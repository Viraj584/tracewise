import http from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore, StoreError } from './store.mjs';

export const DEFAULT_HOST = '127.0.0.1';
export const DEFAULT_PORT = 8000;
export const DEFAULT_DATA_PATH = fileURLToPath(new URL('./data/stacks.json', import.meta.url));
export const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);
export const MAX_BODY_BYTES = 4096;

const JSON_CONTENT_TYPE = 'application/json';

class HttpError extends Error {
  constructor(status, code, message, headers = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.headers = headers;
  }
}

/**
 * Build the HTTP server around a store. Exported so tests (or another process)
 * can listen on an ephemeral port without going through the CLI.
 */
export function createHttpServer({ store, log = false } = {}) {
  if (!store) throw new TypeError('createHttpServer requires a store.');

  const server = http.createServer((request, response) => {
    handleRequest(request, response, store, log).catch((error) => {
      console.error('Unhandled request error:', error);
      if (!response.headersSent) {
        sendJson(response, 500, { error: 'Internal server error.', code: 'internal_error' });
      } else {
        response.destroy();
      }
    });
  });

  server.headersTimeout = 10_000;
  server.requestTimeout = 15_000;

  server.on('clientError', (error, socket) => {
    if (socket.writable) {
      socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
    }
  });

  return server;
}

/**
 * Load the store and bind the server. The host must be a loopback address so
 * the lab is never exposed to a network by accident.
 */
export async function startServer({
  host = DEFAULT_HOST,
  port = DEFAULT_PORT,
  dataPath = DEFAULT_DATA_PATH,
  log = false,
} = {}) {
  if (!ALLOWED_HOSTS.has(host)) {
    throw new Error(
      `Refusing to bind to non-loopback host ${JSON.stringify(host)}. Allowed hosts: ${[...ALLOWED_HOSTS].join(', ')}.`,
    );
  }
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new TypeError(`port must be an integer between 0 and 65535; received ${JSON.stringify(port)}.`);
  }

  const store = await createStore(dataPath);
  const server = createHttpServer({ store, log });

  await new Promise((resolveListen, rejectListen) => {
    const onError = (error) => {
      server.off('listening', onListening);
      rejectListen(error);
    };
    const onListening = () => {
      server.off('error', onError);
      resolveListen();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, host);
  });

  const address = server.address();
  const boundPort = address && typeof address === 'object' ? address.port : port;
  let closing;

  return {
    server,
    store,
    host,
    port: boundPort,
    url: formatOrigin(host, boundPort),
    dataPath,
    close() {
      if (closing) return closing;
      closing = new Promise((resolveClose) => {
        const timer = setTimeout(() => server.closeAllConnections?.(), 1000);
        timer.unref();
        server.close(() => {
          clearTimeout(timer);
          resolveClose();
        });
        server.closeIdleConnections?.();
      });
      return closing;
    },
  };
}

async function handleRequest(request, response, store, log) {
  const startedAt = process.hrtime.bigint();

  if (log) {
    response.on('finish', () => {
      const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
      console.log(
        `${request.method} ${request.url} -> ${response.statusCode} (${elapsedMs.toFixed(1)} ms)`,
      );
    });
  }

  try {
    await routeRequest(request, response, store);
  } catch (error) {
    sendError(request, response, error);
  }
}

async function routeRequest(request, response, store) {
  let pathname;
  try {
    pathname = new URL(request.url, 'http://localhost').pathname;
  } catch {
    throw new HttpError(400, 'invalid_url', 'Request URL is invalid.');
  }

  // Treat /stacks/ the same as /stacks, but keep the root path alone.
  if (pathname.length > 1) pathname = pathname.replace(/\/+$/, '');

  const method = (request.method ?? 'GET').toUpperCase();

  if (pathname === '/health') {
    if (method !== 'GET') throw methodNotAllowed(method, pathname, ['GET']);
    sendJson(response, 200, {
      status: 'ok',
      service: 'stack-atlas-node-api',
      uptimeSeconds: Number(process.uptime().toFixed(3)),
      stacks: store.count(),
    });
    return;
  }

  if (pathname === '/stacks') {
    if (method === 'GET') {
      const stacks = store.list();
      sendJson(response, 200, { stacks, count: stacks.length });
      return;
    }
    if (method === 'POST') {
      requireJsonContentType(request);
      const payload = await readJsonBody(request);
      const record = await store.create(payload);
      sendJson(response, 201, record, { location: `/stacks/${record.id}` });
      return;
    }
    throw methodNotAllowed(method, pathname, ['GET', 'POST']);
  }

  const match = /^\/stacks\/([^/]+)$/.exec(pathname);
  if (match) {
    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      throw new HttpError(400, 'invalid_path', 'Stack id is not valid URL encoding.');
    }

    if (method === 'GET') {
      const record = store.get(id);
      if (!record) throw notFound(id);
      sendJson(response, 200, record);
      return;
    }
    if (method === 'PATCH') {
      requireJsonContentType(request);
      const payload = await readJsonBody(request);
      const record = await store.update(id, payload);
      sendJson(response, 200, record);
      return;
    }
    if (method === 'DELETE') {
      await store.remove(id);
      sendEmpty(response, 204);
      return;
    }
    throw methodNotAllowed(method, pathname, ['GET', 'PATCH', 'DELETE']);
  }

  throw new HttpError(404, 'not_found', `No route matches ${method} ${pathname}.`);
}

function requireJsonContentType(request) {
  const header = request.headers['content-type'];
  if (typeof header !== 'string') {
    throw new HttpError(
      415,
      'unsupported_media_type',
      'Content-Type must be application/json.',
    );
  }

  const mediaType = header.split(';', 1)[0].trim().toLowerCase();
  if (mediaType !== JSON_CONTENT_TYPE) {
    throw new HttpError(
      415,
      'unsupported_media_type',
      `Content-Type must be application/json; received ${JSON.stringify(mediaType)}.`,
    );
  }
}

async function readJsonBody(request) {
  const declared = request.headers['content-length'];
  if (declared !== undefined) {
    if (!/^\d+$/.test(declared)) {
      throw new HttpError(
        400,
        'invalid_content_length',
        'Content-Length must be a non-negative integer.',
      );
    }
    if (Number(declared) > MAX_BODY_BYTES) {
      // Reject before reading. sendError() closes this connection, so the
      // unread body cannot be mistaken for the start of the next request.
      throw payloadTooLarge();
    }
  }

  const chunks = [];
  let total = 0;
  let tooLarge = false;

  try {
    for await (const chunk of request) {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        tooLarge = true;
        chunks.length = 0;
        continue;
      }
      chunks.push(chunk);
    }
  } catch {
    throw new HttpError(400, 'incomplete_body', 'Request body could not be read.');
  }

  if (tooLarge) throw payloadTooLarge();

  let payload;
  try {
    payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'invalid_json', 'Request body must be valid JSON.');
  }

  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    throw new HttpError(400, 'invalid_payload', 'Request body must be a JSON object.');
  }

  return payload;
}

function payloadTooLarge() {
  return new HttpError(
    413,
    'payload_too_large',
    `Request body must be at most ${MAX_BODY_BYTES} bytes.`,
  );
}

function notFound(id) {
  return new HttpError(404, 'not_found', `No stack exists with id ${JSON.stringify(id)}.`);
}

function methodNotAllowed(method, pathname, allowed) {
  return new HttpError(
    405,
    'method_not_allowed',
    `Method ${method} is not allowed for ${pathname}.`,
    { allow: allowed.join(', ') },
  );
}

function sendError(request, response, error) {
  let status = 500;
  let code = 'internal_error';
  let message = 'Internal server error.';
  let headers = {};

  if (error instanceof HttpError) {
    ({ status, code, message, headers } = error);
  } else if (error instanceof StoreError) {
    status = error.status;
    code = error.code;
    message = error.message;
  }

  if (status >= 500) {
    console.error(`${request.method} ${request.url} failed:`, error);
  }

  if (response.headersSent) {
    response.destroy();
    return;
  }
  if (response.writableEnded || response.destroyed) return;

  // If the request body was never consumed, ask the client to close instead of
  // trying to reuse a connection that still has unread bytes on it.
  if (!request.complete) {
    response.shouldKeepAlive = false;
    headers = { ...headers, connection: 'close' };
    request.resume();
  }

  sendJson(response, status, { error: message, code }, headers);
}

function sendJson(response, status, payload, headers = {}) {
  const body = Buffer.from(`${JSON.stringify(payload)}\n`, 'utf8');
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': String(body.length),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...headers,
  });
  response.end(body);
}

function sendEmpty(response, status, headers = {}) {
  response.writeHead(status, {
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...headers,
  });
  response.end();
}

function formatOrigin(host, port) {
  const bracketedHost = host.includes(':') ? `[${host}]` : host;
  return `http://${bracketedHost}:${port}`;
}

export function parseArgs(argv = []) {
  const options = {
    host: DEFAULT_HOST,
    port: DEFAULT_PORT,
    data: DEFAULT_DATA_PATH,
    help: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];

    if (argument === '--help' || argument === '-h') {
      options.help = true;
      continue;
    }

    if (!argument.startsWith('--')) {
      throw new Error(`Unexpected argument: ${argument}`);
    }

    const equals = argument.indexOf('=');
    const flag = equals === -1 ? argument : argument.slice(0, equals);
    let value = equals === -1 ? undefined : argument.slice(equals + 1);

    if (!['--host', '--port', '--data'].includes(flag)) {
      throw new Error(`Unknown option: ${flag}. Try --help.`);
    }

    if (value === undefined) {
      value = argv[index + 1];
      if (value === undefined || value.startsWith('--')) {
        throw new Error(`Option ${flag} requires a value.`);
      }
      index += 1;
    }

    if (value === '') {
      throw new Error(`Option ${flag} requires a value.`);
    }

    if (flag === '--host') {
      options.host = value;
    } else if (flag === '--port') {
      if (!/^\d+$/.test(value) || Number(value) > 65535) {
        throw new Error(`--port must be an integer between 0 and 65535; received ${JSON.stringify(value)}.`);
      }
      options.port = Number(value);
    } else {
      options.data = resolve(value);
    }
  }

  if (!options.help && !ALLOWED_HOSTS.has(options.host)) {
    throw new Error(
      `--host must be a loopback host (${[...ALLOWED_HOSTS].join(', ')}); received ${JSON.stringify(options.host)}.`,
    );
  }

  return options;
}

function printHelp() {
  console.log(`Stack Atlas API - zero-dependency JSON REST lab

Usage:
  node server.mjs [options]

Options:
  --host <host>   Loopback host: 127.0.0.1, localhost, or ::1 (default: ${DEFAULT_HOST})
  --port <port>   TCP port, 0-65535 (default: ${DEFAULT_PORT})
  --data <path>   JSON data file (default: ${DEFAULT_DATA_PATH})
  --help, -h      Show this help

Environment:
  NODE_API_LOG=1  Log one line per request
`);
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`error: ${error.message}`);
    process.exitCode = 2;
    return;
  }

  if (options.help) {
    printHelp();
    return;
  }

  try {
    const app = await startServer({
      host: options.host,
      port: options.port,
      dataPath: options.data,
      log: process.env.NODE_API_LOG === '1',
    });

    console.log(`Stack Atlas API listening on ${app.url}`);
    console.log(`Data file: ${app.dataPath}`);

    let shuttingDown = false;
    const shutdown = (signal) => {
      if (shuttingDown) return;
      shuttingDown = true;
      console.log(`\nReceived ${signal}; shutting down.`);
      app.close().then(
        () => {
          process.exitCode = 0;
        },
        (error) => {
          console.error('Failed to close cleanly:', error);
          process.exitCode = 1;
        },
      );
      setTimeout(() => process.exit(1), 5000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error(`Failed to start: ${error.message}`);
    process.exitCode = 1;
  }
}

const isMain =
  process.argv[1] !== undefined && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isMain) {
  await main();
}
