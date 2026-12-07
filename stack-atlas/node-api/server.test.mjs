import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  ALLOWED_HOSTS,
  MAX_BODY_BYTES,
  parseArgs,
  startServer,
} from './server.mjs';
import { FIELD_LIMITS, MAX_ITEMS, STORE_VERSION } from './store.mjs';

const SAMPLE = {
  title: 'Node HTTP API',
  stack: 'node:http + JSON file',
  notes: 'A loopback-only REST lab with zero runtime dependencies.',
};

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function makeTempDir() {
  return mkdtemp(join(tmpdir(), 'stack-atlas-node-api-'));
}

async function startTestServer(t, { seed, dataPath } = {}) {
  const dir = await makeTempDir();
  const filePath = dataPath ?? join(dir, 'stacks.json');

  if (seed !== undefined) {
    const contents = typeof seed === 'string' ? seed : `${JSON.stringify(seed, null, 2)}\n`;
    await writeFile(filePath, contents);
  }

  const app = await startServer({
    host: '127.0.0.1',
    port: 0,
    dataPath: filePath,
    log: false,
  });

  t.after(async () => {
    await app.close();
    await rm(dir, { recursive: true, force: true });
  });

  return { ...app, dir, dataPath: filePath };
}

function hasHeader(headers, name) {
  return Object.keys(headers).some((key) => key.toLowerCase() === name.toLowerCase());
}

async function request(app, method, path, { json, body, headers = {} } = {}) {
  const requestHeaders = { ...headers };
  let requestBody = body;

  if (json !== undefined) {
    requestBody = JSON.stringify(json);
    if (!hasHeader(requestHeaders, 'content-type')) {
      requestHeaders['content-type'] = 'application/json';
    }
  }

  const response = await fetch(`${app.url}${path}`, {
    method,
    headers: requestHeaders,
    body: requestBody,
  });
  const text = await response.text();

  let data = null;
  if (text !== '') {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  return { response, status: response.status, headers: response.headers, text, data };
}

function rawRequest({ port, method = 'GET', path = '/', headers = {}, chunks = [] }) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path, headers }, (res) => {
      const parts = [];
      res.on('data', (chunk) => parts.push(chunk));
      res.on('end', () => {
        const text = Buffer.concat(parts).toString('utf8');
        let data = null;
        if (text !== '') {
          try {
            data = JSON.parse(text);
          } catch {
            data = text;
          }
        }
        resolve({ status: res.statusCode, headers: res.headers, text, data });
      });
    });

    req.on('error', reject);
    for (const chunk of chunks) req.write(chunk);
    req.end();
  });
}

function assertNoStore(result) {
  assert.equal(result.headers.get('cache-control'), 'no-store');
}

function assertJsonError(result, status, code) {
  assert.equal(result.status, status);
  assert.match(result.headers.get('content-type') ?? '', /^application\/json/);
  assertNoStore(result);
  assert.equal(result.data?.code, code);
  assert.equal(typeof result.data?.error, 'string');
  assert.ok(result.data.error.length > 0);
}

test('GET /health reports ok and is never cached', async (t) => {
  const app = await startTestServer(t);
  const result = await request(app, 'GET', '/health');

  assert.equal(result.status, 200);
  assert.equal(result.data.status, 'ok');
  assert.equal(result.data.service, 'stack-atlas-node-api');
  assert.equal(result.data.stacks, 0);
  assert.equal(typeof result.data.uptimeSeconds, 'number');
  assert.match(result.headers.get('content-type') ?? '', /^application\/json/);
  assert.equal(result.headers.get('x-content-type-options'), 'nosniff');
  assertNoStore(result);
});

test('full CRUD lifecycle', async (t) => {
  const app = await startTestServer(t);

  const created = await request(app, 'POST', '/stacks', {
    json: {
      title: '  Node HTTP  ',
      stack: '  node:http + JSON file  ',
      notes: '  No runtime dependencies.  ',
    },
  });

  assert.equal(created.status, 201);
  assert.match(created.data.id, UUID_V4);
  assert.equal(created.data.title, 'Node HTTP');
  assert.equal(created.data.stack, 'node:http + JSON file');
  assert.equal(created.data.notes, 'No runtime dependencies.');
  assert.ok(Number.isFinite(Date.parse(created.data.createdAt)));
  assert.equal(created.data.updatedAt, created.data.createdAt);
  assert.equal(created.headers.get('location'), `/stacks/${created.data.id}`);
  assertNoStore(created);

  const id = created.data.id;

  const listed = await request(app, 'GET', '/stacks');
  assert.equal(listed.status, 200);
  assert.equal(listed.data.count, 1);
  assert.deepEqual(listed.data.stacks, [created.data]);
  assertNoStore(listed);

  const fetched = await request(app, 'GET', `/stacks/${id}`);
  assert.equal(fetched.status, 200);
  assert.deepEqual(fetched.data, created.data);

  const patched = await request(app, 'PATCH', `/stacks/${id}`, {
    json: { title: 'Renamed stack' },
  });

  assert.equal(patched.status, 200);
  assert.equal(patched.data.title, 'Renamed stack');
  assert.equal(patched.data.stack, created.data.stack);
  assert.equal(patched.data.notes, created.data.notes);
  assert.equal(patched.data.createdAt, created.data.createdAt);
  assert.ok(
    Date.parse(patched.data.updatedAt) > Date.parse(created.data.createdAt),
    'updatedAt must advance beyond createdAt',
  );
  assertNoStore(patched);

  assertJsonError(
    await request(app, 'PATCH', `/stacks/${id}`, { json: {} }),
    400,
    'empty_patch',
  );
  assertJsonError(
    await request(app, 'PATCH', `/stacks/${id}`, { json: { body: 'not allowed' } }),
    400,
    'unknown_fields',
  );

  const deleted = await request(app, 'DELETE', `/stacks/${id}`);
  assert.equal(deleted.status, 204);
  assert.equal(deleted.text, '');
  assertNoStore(deleted);

  assertJsonError(await request(app, 'GET', `/stacks/${id}`), 404, 'not_found');

  const empty = await request(app, 'GET', '/stacks');
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.data, { stacks: [], count: 0 });

  const persisted = JSON.parse(await readFile(app.dataPath, 'utf8'));
  assert.deepEqual(persisted, { version: STORE_VERSION, stacks: [] });

  const leftovers = (await readdir(app.dir)).filter((name) => name.endsWith('.tmp'));
  assert.deepEqual(leftovers, []);
});

test('list returns newest first', async (t) => {
  const app = await startTestServer(t);
  const ids = [];

  for (const title of ['First', 'Second', 'Third']) {
    const result = await request(app, 'POST', '/stacks', {
      json: { ...SAMPLE, title },
    });
    assert.equal(result.status, 201);
    ids.push(result.data.id);
  }

  const listed = await request(app, 'GET', '/stacks');
  assert.equal(listed.status, 200);
  assert.equal(listed.data.count, 3);
  assert.deepEqual(
    listed.data.stacks.map((item) => item.id),
    [ids[2], ids[1], ids[0]],
  );
});

test('validation enforces field limits and rejects unknown data', async (t) => {
  const app = await startTestServer(t);

  const atLimits = {
    title: 'T'.repeat(FIELD_LIMITS.title),
    stack: 'S'.repeat(FIELD_LIMITS.stack),
    notes: 'N'.repeat(FIELD_LIMITS.notes),
  };
  const accepted = await request(app, 'POST', '/stacks', { json: atLimits });
  assert.equal(accepted.status, 201);
  assert.equal(accepted.data.title, atLimits.title);
  assert.equal(accepted.data.stack, atLimits.stack);
  assert.equal(accepted.data.notes, atLimits.notes);

  // Limits count Unicode code points, not UTF-16 code units.
  const emojiTitle = '😀'.repeat(FIELD_LIMITS.title);
  const emoji = await request(app, 'POST', '/stacks', {
    json: { ...SAMPLE, title: emojiTitle },
  });
  assert.equal(emoji.status, 201);
  assert.equal(emoji.data.title, emojiTitle);

  assertJsonError(
    await request(app, 'POST', '/stacks', {
      json: { ...SAMPLE, title: '😀'.repeat(FIELD_LIMITS.title + 1) },
    }),
    400,
    'invalid_field',
  );

  for (const [field, value] of [
    ['title', 'T'.repeat(FIELD_LIMITS.title + 1)],
    ['stack', 'S'.repeat(FIELD_LIMITS.stack + 1)],
    ['notes', 'N'.repeat(FIELD_LIMITS.notes + 1)],
  ]) {
    assertJsonError(
      await request(app, 'POST', '/stacks', { json: { ...SAMPLE, [field]: value } }),
      400,
      'invalid_field',
    );
  }

  assertJsonError(
    await request(app, 'POST', '/stacks', { json: { title: 'Missing fields' } }),
    400,
    'missing_fields',
  );
  assertJsonError(
    await request(app, 'POST', '/stacks', { json: { ...SAMPLE, extra: true } }),
    400,
    'unknown_fields',
  );
  assertJsonError(
    await request(app, 'POST', '/stacks', { json: { ...SAMPLE, title: '   ' } }),
    400,
    'invalid_field',
  );
  assertJsonError(
    await request(app, 'POST', '/stacks', { json: { ...SAMPLE, notes: 42 } }),
    400,
    'invalid_field',
  );
  assertJsonError(
    await request(app, 'POST', '/stacks', {
      body: '{"title":',
      headers: { 'content-type': 'application/json' },
    }),
    400,
    'invalid_json',
  );
  assertJsonError(
    await request(app, 'POST', '/stacks', {
      body: '[]',
      headers: { 'content-type': 'application/json' },
    }),
    400,
    'invalid_payload',
  );
  assertJsonError(
    await request(app, 'POST', '/stacks', {
      body: 'null',
      headers: { 'content-type': 'application/json' },
    }),
    400,
    'invalid_payload',
  );
});

test('records survive a server restart', async (t) => {
  const dir = await makeTempDir();
  const dataPath = join(dir, 'stacks.json');
  t.after(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  const first = await startServer({ host: '127.0.0.1', port: 0, dataPath, log: false });
  t.after(() => first.close());

  const one = await request(first, 'POST', '/stacks', {
    json: { ...SAMPLE, title: 'Before restart' },
  });
  const two = await request(first, 'POST', '/stacks', {
    json: { ...SAMPLE, title: 'Edited later' },
  });
  assert.equal(one.status, 201);
  assert.equal(two.status, 201);

  const edit = await request(first, 'PATCH', `/stacks/${two.data.id}`, {
    json: { notes: 'Edited before the restart.' },
  });
  assert.equal(edit.status, 200);

  await first.close();

  const second = await startServer({ host: '127.0.0.1', port: 0, dataPath, log: false });
  t.after(() => second.close());

  const listed = await request(second, 'GET', '/stacks');
  assert.equal(listed.status, 200);
  assert.equal(listed.data.count, 2);
  assert.deepEqual(
    listed.data.stacks.map((item) => item.id),
    [two.data.id, one.data.id],
  );
  assert.equal(listed.data.stacks[0].notes, 'Edited before the restart.');

  const removed = await request(second, 'DELETE', `/stacks/${one.data.id}`);
  assert.equal(removed.status, 204);
  await second.close();

  const third = await startServer({ host: '127.0.0.1', port: 0, dataPath, log: false });
  t.after(() => third.close());

  const afterDelete = await request(third, 'GET', '/stacks');
  assert.equal(afterDelete.status, 200);
  assert.deepEqual(afterDelete.data.stacks.map((item) => item.id), [two.data.id]);
});

test('404s and 405s use JSON errors and allow headers', async (t) => {
  const app = await startTestServer(t);

  assertJsonError(await request(app, 'GET', '/missing'), 404, 'not_found');
  assertJsonError(await request(app, 'GET', `/stacks/${randomUUID()}`), 404, 'not_found');
  assertJsonError(
    await request(app, 'PATCH', `/stacks/${randomUUID()}`, { json: { title: 'Nope' } }),
    404,
    'not_found',
  );
  assertJsonError(await request(app, 'DELETE', `/stacks/${randomUUID()}`), 404, 'not_found');

  const put = await request(app, 'PUT', '/stacks', {
    body: '{}',
    headers: { 'content-type': 'application/json' },
  });
  assertJsonError(put, 405, 'method_not_allowed');
  assert.equal(put.headers.get('allow'), 'GET, POST');

  const postToItem = await request(app, 'POST', `/stacks/${randomUUID()}`, {
    json: { ...SAMPLE },
  });
  assertJsonError(postToItem, 405, 'method_not_allowed');
  assert.equal(postToItem.headers.get('allow'), 'GET, PATCH, DELETE');

  const deleteCollection = await request(app, 'DELETE', '/stacks');
  assertJsonError(deleteCollection, 405, 'method_not_allowed');
  assert.equal(deleteCollection.headers.get('allow'), 'GET, POST');

  const healthPost = await request(app, 'POST', '/health');
  assertJsonError(healthPost, 405, 'method_not_allowed');
  assert.equal(healthPost.headers.get('allow'), 'GET');

  const trailing = await request(app, 'GET', '/stacks/');
  assert.equal(trailing.status, 200);
  assert.deepEqual(trailing.data, { stacks: [], count: 0 });
});

test('rejects wrong and missing Content-Type with 415', async (t) => {
  const app = await startTestServer(t);

  const textPlain = await request(app, 'POST', '/stacks', {
    body: JSON.stringify(SAMPLE),
    headers: { 'content-type': 'text/plain' },
  });
  assertJsonError(textPlain, 415, 'unsupported_media_type');

  const form = await request(app, 'PATCH', `/stacks/${randomUUID()}`, {
    body: 'title=Nope',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
  });
  assertJsonError(form, 415, 'unsupported_media_type');

  const missing = await rawRequest({
    port: app.port,
    method: 'POST',
    path: '/stacks',
    chunks: [JSON.stringify(SAMPLE)],
  });
  assert.equal(missing.status, 415);
  assert.equal(missing.headers['cache-control'], 'no-store');
  assert.equal(missing.data.code, 'unsupported_media_type');

  const withCharset = await request(app, 'POST', '/stacks', {
    body: JSON.stringify(SAMPLE),
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
  assert.equal(withCharset.status, 201);
});

test('rejects bodies over the 4096-byte limit with 413', async (t) => {
  const app = await startTestServer(t);

  const oversized = JSON.stringify({ ...SAMPLE, notes: 'x'.repeat(MAX_BODY_BYTES) });
  assert.ok(Buffer.byteLength(oversized) > MAX_BODY_BYTES);

  const declared = await request(app, 'POST', '/stacks', {
    body: oversized,
    headers: { 'content-type': 'application/json' },
  });
  assertJsonError(declared, 413, 'payload_too_large');

  // A much larger declared body is rejected from Content-Length alone, without
  // buffering it or dropping the connection before the error is written.
  const huge = JSON.stringify({ ...SAMPLE, notes: 'x'.repeat(2 * 1024 * 1024) });
  const rejectedEarly = await request(app, 'POST', '/stacks', {
    body: huge,
    headers: { 'content-type': 'application/json' },
  });
  assertJsonError(rejectedEarly, 413, 'payload_too_large');

  // No Content-Length: the server must also enforce the limit while streaming.
  const chunked = await rawRequest({
    port: app.port,
    method: 'POST',
    path: '/stacks',
    headers: { 'content-type': 'application/json' },
    chunks: [oversized],
  });
  assert.equal(chunked.status, 413);
  assert.equal(chunked.headers['cache-control'], 'no-store');
  assert.equal(chunked.data.code, 'payload_too_large');

  const health = await request(app, 'GET', '/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.stacks, 0);
});

test(`refuses to create more than ${MAX_ITEMS} stacks`, async (t) => {
  const records = Array.from({ length: MAX_ITEMS }, (_, index) => {
    const timestamp = new Date(Date.UTC(2026, 0, 1) + index * 1000).toISOString();
    return {
      id: randomUUID(),
      title: `Seeded stack ${index + 1}`,
      stack: `Stack ${index + 1}`,
      notes: `Seed record ${index + 1}.`,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  });

  const app = await startTestServer(t, {
    seed: { version: STORE_VERSION, stacks: records },
  });

  const listed = await request(app, 'GET', '/stacks');
  assert.equal(listed.status, 200);
  assert.equal(listed.data.count, MAX_ITEMS);
  assert.equal(listed.data.stacks.length, MAX_ITEMS);

  assertJsonError(
    await request(app, 'POST', '/stacks', { json: SAMPLE }),
    409,
    'limit_reached',
  );

  const removed = await request(app, 'DELETE', `/stacks/${records[0].id}`);
  assert.equal(removed.status, 204);

  const created = await request(app, 'POST', '/stacks', { json: SAMPLE });
  assert.equal(created.status, 201);
});

test('refuses to bind to non-loopback hosts', async (t) => {
  const dir = await makeTempDir();
  t.after(() => rm(dir, { recursive: true, force: true }));

  for (const host of ['0.0.0.0', '192.168.1.20', 'example.com', '::']) {
    await assert.rejects(
      startServer({ host, port: 0, dataPath: join(dir, 'stacks.json'), log: false }),
      /non-loopback host/,
    );
  }

  assert.deepEqual([...ALLOWED_HOSTS].sort(), ['127.0.0.1', '::1', 'localhost']);
});

test('CLI argument parsing accepts flags and rejects unsafe values', () => {
  const defaults = parseArgs([]);
  assert.equal(defaults.host, '127.0.0.1');
  assert.equal(defaults.port, 8000);
  assert.equal(defaults.help, false);

  const parsed = parseArgs(['--host=::1', '--port', '0', '--data', './tmp/stacks.json']);
  assert.equal(parsed.host, '::1');
  assert.equal(parsed.port, 0);
  assert.ok(parsed.data.endsWith(join('tmp', 'stacks.json')));

  assert.equal(parseArgs(['--help']).help, true);
  assert.throws(() => parseArgs(['--host', '0.0.0.0']), /loopback host/);
  assert.throws(() => parseArgs(['--port', 'abc']), /--port/);
  assert.throws(() => parseArgs(['--port', '70000']), /--port/);
  assert.throws(() => parseArgs(['--port']), /requires a value/);
  assert.throws(() => parseArgs(['--unknown']), /Unknown option/);
});

test('reports corrupt and unsupported data files', async (t) => {
  const dir = await makeTempDir();
  t.after(() => rm(dir, { recursive: true, force: true }));

  const corruptPath = join(dir, 'corrupt.json');
  await writeFile(corruptPath, '{"stacks": [');

  await assert.rejects(
    startServer({ host: '127.0.0.1', port: 0, dataPath: corruptPath, log: false }),
    /not valid JSON/,
  );

  const futurePath = join(dir, 'future.json');
  await writeFile(futurePath, JSON.stringify({ version: STORE_VERSION + 1, stacks: [] }));

  await assert.rejects(
    startServer({ host: '127.0.0.1', port: 0, dataPath: futurePath, log: false }),
    /Unsupported data file version/,
  );
});
