import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

export const MAX_ITEMS = 200;
export const FIELD_LIMITS = Object.freeze({ title: 120, stack: 80, notes: 1000 });
export const STORE_VERSION = 1;

const FIELDS = Object.keys(FIELD_LIMITS);
const RECORD_FIELDS = ['id', ...FIELDS, 'createdAt', 'updatedAt'];

export class StoreError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'StoreError';
    this.code = code;
    this.status = status;
  }
}

/**
 * Create a JSON-file backed store. Records are kept in memory for reads and the
 * whole collection is persisted atomically after each mutation. Mutations run
 * one at a time so concurrent requests cannot lose each other's writes.
 */
export async function createStore(filePath) {
  if (typeof filePath !== 'string' || filePath.trim() === '') {
    throw new TypeError('filePath must be a non-empty string.');
  }

  const absolutePath = resolve(filePath);
  await mkdir(dirname(absolutePath), { recursive: true });

  let items = await loadItems(absolutePath);
  let tail = Promise.resolve();

  function serialize(task) {
    const result = tail.then(task);
    tail = result.catch(() => {});
    return result;
  }

  async function commit(nextItems) {
    await writeStoreFile(absolutePath, { version: STORE_VERSION, stacks: nextItems });
    items = nextItems;
  }

  return {
    filePath: absolutePath,

    list() {
      return items.map(copyRecord);
    },

    get(id) {
      const found = items.find((item) => item.id === id);
      return found ? copyRecord(found) : null;
    },

    count() {
      return items.length;
    },

    create(input) {
      return serialize(async () => {
        const fields = normalizeFields(input, { partial: false });
        if (items.length >= MAX_ITEMS) {
          throw new StoreError(
            'limit_reached',
            `The store already holds the maximum of ${MAX_ITEMS} stacks. Delete one before creating another.`,
            409,
          );
        }

        const now = new Date().toISOString();
        const record = {
          id: randomUUID(),
          ...fields,
          createdAt: now,
          updatedAt: now,
        };

        await commit([record, ...items]);
        return copyRecord(record);
      });
    },

    update(id, patch) {
      return serialize(async () => {
        const fields = normalizeFields(patch, { partial: true });
        const index = items.findIndex((item) => item.id === id);
        if (index === -1) {
          throw new StoreError('not_found', `No stack exists with id ${JSON.stringify(id)}.`, 404);
        }

        const current = items[index];
        const record = {
          ...current,
          ...fields,
          updatedAt: nextTimestamp(current.updatedAt),
        };
        const nextItems = items.slice();
        nextItems[index] = record;

        await commit(nextItems);
        return copyRecord(record);
      });
    },

    remove(id) {
      return serialize(async () => {
        const index = items.findIndex((item) => item.id === id);
        if (index === -1) {
          throw new StoreError('not_found', `No stack exists with id ${JSON.stringify(id)}.`, 404);
        }

        const removed = items[index];
        const nextItems = items.slice(0, index).concat(items.slice(index + 1));
        await commit(nextItems);
        return copyRecord(removed);
      });
    },
  };
}

function copyRecord(record) {
  return { ...record };
}

function charLength(value) {
  return Array.from(value).length;
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeFields(input, { partial }) {
  if (!isPlainObject(input)) {
    throw new StoreError('invalid_payload', 'Request body must be a JSON object.');
  }

  const unknown = Object.keys(input).filter((key) => !FIELDS.includes(key));
  if (unknown.length > 0) {
    throw new StoreError(
      'unknown_fields',
      `Unknown field(s): ${unknown.sort().join(', ')}. Allowed fields: ${FIELDS.join(', ')}.`,
    );
  }

  if (!partial) {
    const missing = FIELDS.filter((field) => !Object.hasOwn(input, field));
    if (missing.length > 0) {
      throw new StoreError('missing_fields', `Missing required field(s): ${missing.join(', ')}.`);
    }
  } else if (Object.keys(input).length === 0) {
    throw new StoreError('empty_patch', `Provide at least one of: ${FIELDS.join(', ')}.`);
  }

  const normalized = {};
  for (const field of FIELDS) {
    if (!Object.hasOwn(input, field)) continue;

    const value = input[field];
    if (typeof value !== 'string') {
      throw new StoreError('invalid_field', `Field '${field}' must be a string.`);
    }

    const trimmed = value.trim();
    if (trimmed === '') {
      throw new StoreError('invalid_field', `Field '${field}' must not be empty.`);
    }

    // Count Unicode code points so an emoji is one character, not two.
    if (charLength(trimmed) > FIELD_LIMITS[field]) {
      throw new StoreError(
        'invalid_field',
        `Field '${field}' must be at most ${FIELD_LIMITS[field]} characters.`,
      );
    }

    normalized[field] = trimmed;
  }

  return normalized;
}

function nextTimestamp(previousIso) {
  const previous = Date.parse(previousIso);
  const now = Date.now();
  const next = Number.isFinite(previous) ? Math.max(now, previous + 1) : now;
  return new Date(next).toISOString();
}

async function loadItems(filePath) {
  let raw;
  try {
    raw = await readFile(filePath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new StoreError('store_corrupt', `Data file is not valid JSON: ${filePath}`, 500);
  }

  if (!isPlainObject(parsed) || !Array.isArray(parsed.stacks)) {
    throw new StoreError(
      'store_corrupt',
      `Data file must contain an object with a "stacks" array: ${filePath}`,
      500,
    );
  }

  if (parsed.version !== STORE_VERSION) {
    throw new StoreError(
      'store_unsupported',
      `Unsupported data file version ${JSON.stringify(parsed.version)}; expected ${STORE_VERSION}.`,
      500,
    );
  }

  if (parsed.stacks.length > MAX_ITEMS) {
    throw new StoreError(
      'store_corrupt',
      `Data file holds ${parsed.stacks.length} stacks; the maximum is ${MAX_ITEMS}.`,
      500,
    );
  }

  const seenIds = new Set();
  return parsed.stacks.map((record, index) => validateStoredRecord(record, index, seenIds));
}

function validateStoredRecord(record, index, seenIds) {
  const where = `stacks[${index}]`;
  if (!isPlainObject(record)) {
    throw new StoreError('store_corrupt', `${where} must be a JSON object.`, 500);
  }

  const keys = Object.keys(record);
  const unknown = keys.filter((key) => !RECORD_FIELDS.includes(key));
  const missing = RECORD_FIELDS.filter((field) => !Object.hasOwn(record, field));
  if (unknown.length > 0 || missing.length > 0) {
    throw new StoreError(
      'store_corrupt',
      `${where} must have exactly these fields: ${RECORD_FIELDS.join(', ')}.`,
      500,
    );
  }

  if (typeof record.id !== 'string' || record.id.trim() === '') {
    throw new StoreError('store_corrupt', `${where}.id must be a non-empty string.`, 500);
  }
  if (seenIds.has(record.id)) {
    throw new StoreError('store_corrupt', `${where}.id is duplicated: ${record.id}`, 500);
  }
  seenIds.add(record.id);

  for (const field of FIELDS) {
    const value = record[field];
    if (typeof value !== 'string') {
      throw new StoreError('store_corrupt', `${where}.${field} must be a string.`, 500);
    }
    if (value !== value.trim() || value === '') {
      throw new StoreError(
        'store_corrupt',
        `${where}.${field} must be non-empty and have no leading or trailing whitespace.`,
        500,
      );
    }
    if (charLength(value) > FIELD_LIMITS[field]) {
      throw new StoreError(
        'store_corrupt',
        `${where}.${field} must be at most ${FIELD_LIMITS[field]} characters.`,
        500,
      );
    }
  }

  for (const field of ['createdAt', 'updatedAt']) {
    if (typeof record[field] !== 'string' || !Number.isFinite(Date.parse(record[field]))) {
      throw new StoreError('store_corrupt', `${where}.${field} must be an ISO date string.`, 500);
    }
  }

  return {
    id: record.id,
    title: record.title,
    stack: record.stack,
    notes: record.notes,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

/**
 * Write to a sibling temp file, fsync it, then rename over the target. A reader
 * therefore sees either the complete old file or the complete new one, never a
 * half-written document.
 */
async function writeStoreFile(filePath, data) {
  const tempPath = `${filePath}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`;
  const payload = `${JSON.stringify(data, null, 2)}\n`;
  let handle;

  try {
    handle = await open(tempPath, 'wx', 0o600);
    await handle.writeFile(payload, 'utf8');
    await handle.sync();
    await handle.close();
    handle = undefined;
    await rename(tempPath, filePath);
  } catch (error) {
    if (handle) await handle.close().catch(() => {});
    await unlink(tempPath).catch(() => {});
    throw error;
  }

  // Best effort: fsync the directory so the rename itself survives a crash.
  // Some platforms do not allow opening a directory for this, so ignore errors.
  try {
    const directory = await open(dirname(filePath), 'r');
    try {
      await directory.sync();
    } finally {
      await directory.close();
    }
  } catch {
    // Not supported on every platform; the file data is already durable.
  }
}
