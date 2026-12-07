// Minimal dependency-free Node service for the deployment reference lab.
// It exposes liveness and readiness endpoints so the container, proxy and
// orchestrator can be observed without pulling a framework into the example.

import { createServer } from "node:http";
import { connect } from "node:net";

const PORT = Number.parseInt(process.env.PORT ?? "3000", 10);
const HOST = process.env.HOST ?? "0.0.0.0";

function probe(host, port, timeoutMs = 1000) {
  return new Promise((resolve) => {
    const socket = connect({ host, port });
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs, () => finish(false));
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
  });
}

function redisTarget() {
  try {
    const url = new URL(process.env.REDIS_URL ?? "redis://cache:6379");
    return { host: url.hostname, port: Number(url.port || 6379) };
  } catch {
    return { host: "cache", port: 6379 };
  }
}

async function readiness() {
  const redis = redisTarget();
  const [postgres, cache] = await Promise.all([
    probe(process.env.PGHOST ?? "db", Number(process.env.PGPORT ?? 5432)),
    probe(redis.host, redis.port),
  ]);
  return { postgres, cache };
}

function send(response, status, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(body);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    send(response, 405, { error: "method not allowed" });
    return;
  }

  if (url.pathname === "/health") {
    send(response, 200, { status: "ok", service: "tracewise-api" });
    return;
  }

  if (url.pathname === "/ready") {
    const checks = await readiness();
    const ready = checks.postgres && checks.cache;
    send(response, ready ? 200 : 503, { status: ready ? "ready" : "not-ready", checks });
    return;
  }

  if (url.pathname === "/") {
    send(response, 200, {
      service: "tracewise-api",
      message: "Deployment reference fixture. See /health and /ready.",
    });
    return;
  }

  send(response, 404, { error: "not found" });
});

function shutdown(signal) {
  console.log(`received ${signal}, shutting down`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

server.listen(PORT, HOST, () => {
  console.log(`tracewise-api listening on http://${HOST}:${PORT}`);
});
