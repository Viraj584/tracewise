import argparse
import json
import os
import sqlite3
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8000
DEFAULT_DB_PATH = str(Path(__file__).with_name("notes.db"))
ALLOWED_HOSTS = {"127.0.0.1", "localhost", "::1"}
MAX_BODY_BYTES = 4096
MAX_TITLE_LEN = 120
MAX_BODY_LEN = 2000
MAX_NOTES = 100


def utc_now_iso():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def init_db(db_path):
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                body TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


def get_conn(db_path):
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn


def _json_error(message, status):
    return status, {"error": message}


def validate_note_payload(payload):
    if not isinstance(payload, dict):
        return None, _json_error("Request body must be a JSON object.", HTTPStatus.BAD_REQUEST)

    allowed = {"title", "body"}
    unknown = set(payload.keys()) - allowed
    if unknown:
        return None, _json_error(f"Unknown fields: {', '.join(sorted(unknown))}.", HTTPStatus.BAD_REQUEST)

    missing = [field for field in ("title", "body") if field not in payload]
    if missing:
        return None, _json_error(f"Missing required fields: {', '.join(missing)}.", HTTPStatus.BAD_REQUEST)

    title = payload["title"]
    body = payload["body"]
    if not isinstance(title, str) or not isinstance(body, str):
        return None, _json_error("Fields 'title' and 'body' must be strings.", HTTPStatus.BAD_REQUEST)

    title = title.strip()
    body = body.strip()
    if not title:
        return None, _json_error("Field 'title' must not be empty.", HTTPStatus.BAD_REQUEST)
    if not body:
        return None, _json_error("Field 'body' must not be empty.", HTTPStatus.BAD_REQUEST)
    if len(title) > MAX_TITLE_LEN:
        return None, _json_error(f"Field 'title' must be at most {MAX_TITLE_LEN} characters.", HTTPStatus.BAD_REQUEST)
    if len(body) > MAX_BODY_LEN:
        return None, _json_error(f"Field 'body' must be at most {MAX_BODY_LEN} characters.", HTTPStatus.BAD_REQUEST)

    return {"title": title, "body": body}, None


def list_notes(db_path, limit=MAX_NOTES):
    safe_limit = max(1, min(int(limit), MAX_NOTES))
    conn = get_conn(db_path)
    try:
        rows = conn.execute(
            """
            SELECT id, title, body, created_at
            FROM notes
            ORDER BY id DESC
            LIMIT ?
            """,
            (safe_limit,),
        ).fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


def create_note(db_path, title, body):
    created_at = utc_now_iso()
    conn = get_conn(db_path)
    try:
        cur = conn.execute(
            """
            INSERT INTO notes (title, body, created_at)
            VALUES (?, ?, ?)
            """,
            (title, body, created_at),
        )
        conn.commit()
        note_id = cur.lastrowid
        row = conn.execute(
            "SELECT id, title, body, created_at FROM notes WHERE id = ?",
            (note_id,),
        ).fetchone()
        return dict(row)
    finally:
        conn.close()


class NotesHandler(BaseHTTPRequestHandler):
    server_version = "NotesAPI/1.0"

    def log_message(self, fmt, *args):
        # Keep test output clean; enable with NOTES_API_LOG=1.
        if os.environ.get("NOTES_API_LOG") == "1":
            super().log_message(fmt, *args)

    def _send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        content_type = (self.headers.get("Content-Type") or "").split(";", 1)[0].strip().lower()
        if content_type != "application/json":
            return None, _json_error("Content-Type must be application/json.", HTTPStatus.UNSUPPORTED_MEDIA_TYPE)

        raw_length = self.headers.get("Content-Length")
        if raw_length is None:
            return None, _json_error("Content-Length header is required.", HTTPStatus.LENGTH_REQUIRED)

        try:
            length = int(raw_length)
        except ValueError:
            return None, _json_error("Invalid Content-Length header.", HTTPStatus.BAD_REQUEST)

        if length < 0:
            return None, _json_error("Invalid Content-Length header.", HTTPStatus.BAD_REQUEST)
        if length > MAX_BODY_BYTES:
            return None, _json_error(f"Request body too large (max {MAX_BODY_BYTES} bytes).", HTTPStatus.REQUEST_ENTITY_TOO_LARGE)

        raw = self.rfile.read(length)
        if len(raw) != length:
            return None, _json_error("Incomplete request body.", HTTPStatus.BAD_REQUEST)

        try:
            payload = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None, _json_error("Request body must be valid JSON.", HTTPStatus.BAD_REQUEST)

        return payload, None

    def _handle_notes_get(self):
        notes = list_notes(self.server.db_path)
        self._send_json(HTTPStatus.OK, {"notes": notes})

    def _handle_notes_post(self):
        payload, err = self._read_json_body()
        if err:
            status, body = err
            self._send_json(status, body)
            return

        note, err = validate_note_payload(payload)
        if err:
            status, body = err
            self._send_json(status, body)
            return

        created = create_note(self.server.db_path, note["title"], note["body"])
        self._send_json(HTTPStatus.CREATED, created)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path != "/notes":
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found."})
            return
        self._handle_notes_get()

    def do_POST(self):
        path = urlsplit(self.path).path
        if path != "/notes":
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found."})
            return
        self._handle_notes_post()

    def do_PUT(self):
        self._send_json(HTTPStatus.METHOD_NOT_ALLOWED, {"error": "Method not allowed."})

    def do_DELETE(self):
        self._send_json(HTTPStatus.METHOD_NOT_ALLOWED, {"error": "Method not allowed."})

    def do_PATCH(self):
        self._send_json(HTTPStatus.METHOD_NOT_ALLOWED, {"error": "Method not allowed."})


class NotesServer(ThreadingHTTPServer):
    def __init__(self, server_address, db_path):
        super().__init__(server_address, NotesHandler)
        self.db_path = db_path


def create_server(host=DEFAULT_HOST, port=DEFAULT_PORT, db_path=DEFAULT_DB_PATH):
    if host not in ALLOWED_HOSTS:
        raise ValueError(f"Refusing to bind to non-loopback host: {host!r}")
    init_db(db_path)
    return NotesServer((host, port), db_path)


def serve(host=DEFAULT_HOST, port=DEFAULT_PORT, db_path=DEFAULT_DB_PATH):
    server = create_server(host=host, port=port, db_path=db_path)
    actual_host, actual_port = server.server_address
    print(f"Notes API listening on http://{actual_host}:{actual_port} (db: {server.db_path})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description="Minimal stdlib study-notes API (loopback only).")
    parser.add_argument("--host", default=DEFAULT_HOST, help=f"Loopback host to bind (default: {DEFAULT_HOST})")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help=f"Port to bind (default: {DEFAULT_PORT})")
    parser.add_argument("--db", default=DEFAULT_DB_PATH, help=f"SQLite database path (default: {DEFAULT_DB_PATH})")
    return parser.parse_args(argv)


def main(argv=None):
    args = parse_args(argv)
    serve(host=args.host, port=args.port, db_path=args.db)


if __name__ == "__main__":
    main()
