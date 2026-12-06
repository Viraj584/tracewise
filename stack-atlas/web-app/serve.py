"""Serve one HTML file and reuse the sibling API on the same loopback origin."""
import argparse
import sys
from http.server import ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'api'))
from app import NotesHandler, init_db


class NotebookHandler(NotesHandler):
    def do_GET(self):
        if self.path != '/':
            return super().do_GET()
        page = (HERE / 'index.html').read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(page)))
        self.end_headers()
        self.wfile.write(page)


def make_server(port, database):
    init_db(database)
    server = ThreadingHTTPServer(('127.0.0.1', port), NotebookHandler)
    server.db_path = database
    return server


if __name__ == '__main__':
    args = argparse.ArgumentParser()
    args.add_argument('--port', type=int, default=8081)
    args.add_argument('--db', type=Path, default=HERE / 'notebook.db')
    options = args.parse_args()
    with make_server(options.port, options.db) as app:
        print(f'Open http://127.0.0.1:{app.server_port}/', flush=True)
        try:
            app.serve_forever()
        except KeyboardInterrupt:
            pass
