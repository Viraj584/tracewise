"""Minimal dependency-free Python service for the deployment reference lab.

The standard library keeps the container build reproducible offline; swap this
module for a real ASGI/WSGI app and keep the same /health and /ready contract.
"""

from __future__ import annotations

import json
import os
import signal
import socket
import sys
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "8000"))


def probe(host: str, port: int, timeout: float = 1.0) -> bool:
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except OSError:
        return False


def redis_target() -> tuple[str, int]:
    parsed = urlparse(os.environ.get("REDIS_URL", "redis://cache:6379"))
    return parsed.hostname or "cache", parsed.port or 6379


class Handler(BaseHTTPRequestHandler):
    server_version = "tracewise-api"
    sys_version = ""

    def _send(self, status: HTTPStatus, payload: dict[str, object]) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802 - required by BaseHTTPRequestHandler
        path = urlparse(self.path).path
        if path == "/health":
            self._send(HTTPStatus.OK, {"status": "ok", "service": "tracewise-api"})
        elif path == "/ready":
            cache_host, cache_port = redis_target()
            checks = {
                "postgres": probe(os.environ.get("PGHOST", "db"), int(os.environ.get("PGPORT", "5432"))),
                "cache": probe(cache_host, cache_port),
            }
            ready = all(checks.values())
            self._send(
                HTTPStatus.OK if ready else HTTPStatus.SERVICE_UNAVAILABLE,
                {"status": "ready" if ready else "not-ready", "checks": checks},
            )
        elif path == "/":
            self._send(
                HTTPStatus.OK,
                {
                    "service": "tracewise-api",
                    "message": "Deployment reference fixture. See /health and /ready.",
                },
            )
        else:
            self._send(HTTPStatus.NOT_FOUND, {"error": "not found"})

    def do_HEAD(self) -> None:  # noqa: N802 - required by BaseHTTPRequestHandler
        self.do_GET()

    def log_message(self, fmt: str, *args: object) -> None:
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


def main() -> None:
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
    signal.signal(signal.SIGINT, lambda *_: sys.exit(0))
    print(f"tracewise-api listening on http://{HOST}:{PORT}", flush=True)
    try:
        server.serve_forever()
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
