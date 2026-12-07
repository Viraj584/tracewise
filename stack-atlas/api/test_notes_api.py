import http.client
import json
import os
import tempfile
import threading
import unittest
from pathlib import Path

import app


class NotesApiIntegrationTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db_path = Path(self.tmp.name) / "test_notes.db"
        self.server = app.create_server(host="127.0.0.1", port=0, db_path=str(self.db_path))
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.port = self.server.server_address[1]

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)
        self.tmp.cleanup()

    def request(self, method, path, body=None, headers=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        payload = None
        req_headers = {"Accept": "application/json"}
        if headers:
            req_headers.update(headers)
        if body is not None:
            payload = json.dumps(body).encode("utf-8")
            req_headers.setdefault("Content-Type", "application/json")
            req_headers["Content-Length"] = str(len(payload))
        conn.request(method, path, body=payload, headers=req_headers)
        resp = conn.getresponse()
        raw = resp.read()
        conn.close()
        parsed = json.loads(raw.decode("utf-8")) if raw else None
        return resp.status, dict(resp.getheaders()), parsed

    def request_raw(self, method, path, body_bytes=b"", headers=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        req_headers = {"Accept": "application/json"}
        if headers:
            req_headers.update(headers)
        if body_bytes:
            req_headers.setdefault("Content-Length", str(len(body_bytes)))
        conn.request(method, path, body=body_bytes, headers=req_headers)
        resp = conn.getresponse()
        raw = resp.read()
        conn.close()
        parsed = json.loads(raw.decode("utf-8")) if raw else None
        return resp.status, dict(resp.getheaders()), parsed

    def test_get_notes_empty(self):
        status, _, data = self.request("GET", "/notes")
        self.assertEqual(status, 200)
        self.assertEqual(data, {"notes": []})

    def test_post_note_then_get(self):
        status, _, created = self.request("POST", "/notes", {"title": "Cell cycle", "body": "Mitosis has phases."})
        self.assertEqual(status, 201)
        self.assertEqual(created["title"], "Cell cycle")
        self.assertEqual(created["body"], "Mitosis has phases.")
        self.assertIsInstance(created["id"], int)
        self.assertIn("created_at", created)

        status, _, data = self.request("GET", "/notes")
        self.assertEqual(status, 200)
        self.assertEqual(len(data["notes"]), 1)
        self.assertEqual(data["notes"][0]["id"], created["id"])
        self.assertEqual(data["notes"][0]["title"], "Cell cycle")

    def test_post_rejects_missing_fields(self):
        status, _, data = self.request("POST", "/notes", {"title": "Only title"})
        self.assertEqual(status, 400)
        self.assertIn("error", data)

    def test_post_rejects_empty_title(self):
        status, _, data = self.request("POST", "/notes", {"title": "   ", "body": "ok"})
        self.assertEqual(status, 400)
        self.assertIn("error", data)

    def test_post_rejects_too_long_title(self):
        status, _, data = self.request("POST", "/notes", {"title": "x" * 121, "body": "ok"})
        self.assertEqual(status, 400)
        self.assertIn("error", data)

    def test_post_rejects_too_long_body(self):
        status, _, data = self.request("POST", "/notes", {"title": "ok", "body": "x" * 2001})
        self.assertEqual(status, 400)
        self.assertIn("error", data)

    def test_post_rejects_unknown_fields(self):
        status, _, data = self.request("POST", "/notes", {"title": "ok", "body": "ok", "extra": "nope"})
        self.assertEqual(status, 400)
        self.assertIn("error", data)

    def test_post_rejects_non_object_json(self):
        status, _, data = self.request("POST", "/notes", ["not", "an", "object"])
        self.assertEqual(status, 400)
        self.assertIn("error", data)

    def test_post_rejects_invalid_json(self):
        status, _, data = self.request_raw(
            "POST",
            "/notes",
            body_bytes=b"{not json",
            headers={"Content-Type": "application/json", "Content-Length": "9"},
        )
        self.assertEqual(status, 400)
        self.assertIn("error", data)

    def test_post_rejects_wrong_content_type(self):
        body = json.dumps({"title": "t", "body": "b"}).encode("utf-8")
        status, _, data = self.request_raw(
            "POST",
            "/notes",
            body_bytes=body,
            headers={"Content-Type": "text/plain", "Content-Length": str(len(body))},
        )
        self.assertEqual(status, 415)
        self.assertIn("error", data)

    def test_post_rejects_oversized_body(self):
        big_body = "x" * 5000
        body = json.dumps({"title": "t", "body": big_body}).encode("utf-8")
        status, _, data = self.request_raw(
            "POST",
            "/notes",
            body_bytes=body,
            headers={"Content-Type": "application/json", "Content-Length": str(len(body))},
        )
        self.assertEqual(status, 413)
        self.assertIn("error", data)

    def test_method_not_allowed(self):
        status, _, data = self.request_raw("PUT", "/notes", body_bytes=b"")
        self.assertEqual(status, 405)
        self.assertIn("error", data)

    def test_not_found(self):
        status, _, data = self.request("GET", "/nope")
        self.assertEqual(status, 404)
        self.assertIn("error", data)

    def test_get_notes_is_bounded(self):
        for i in range(110):
            status, _, _ = self.request("POST", "/notes", {"title": f"Note {i}", "body": "body"})
            self.assertEqual(status, 201)
        status, _, data = self.request("GET", "/notes")
        self.assertEqual(status, 200)
        self.assertEqual(len(data["notes"]), 100)

    def test_title_and_body_are_stripped(self):
        status, _, created = self.request("POST", "/notes", {"title": "  spaced  ", "body": "  hello  "})
        self.assertEqual(status, 201)
        self.assertEqual(created["title"], "spaced")
        self.assertEqual(created["body"], "hello")


class CreateServerSecurityTests(unittest.TestCase):
    def test_rejects_non_loopback_host(self):
        with tempfile.TemporaryDirectory() as tmp:
            db_path = str(Path(tmp) / "notes.db")
            with self.assertRaises(ValueError):
                app.create_server(host="0.0.0.0", port=0, db_path=db_path)


if __name__ == "__main__":
    unittest.main()
