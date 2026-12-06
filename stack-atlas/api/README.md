# Study Notes API (stdlib + SQLite)

Small loopback-only JSON API for study notes, built with Python standard library and SQLite.

## Scope / safety

- Binds to loopback only (`127.0.0.1`, `localhost`, `::1`).
- SQLite uses parameterized SQL (`?` placeholders).
- Request validation is bounded:
  - `Content-Type: application/json` required for POST
  - `Content-Length` required and capped (4096 bytes max)
  - JSON body must be an object with only `title` and `body`
  - `title`: non-empty string, max 120 chars (trimmed)
  - `body`: non-empty string, max 2000 chars (trimmed)
- `GET /notes` returns at most 100 most recent notes.

## Setup

No dependencies (Python 3 stdlib only).

From the repo root:

```bash
cd stack-atlas/api
```

## Run

```bash
python app.py --host 127.0.0.1 --port 8000 --db ./notes.db
```

The server prints the listening URL. Stop with `Ctrl+C`.

## API

### `POST /notes`

Create a note.

Request JSON:

```json
{
  "title": "Cell cycle",
  "body": "Mitosis phases: prophase, metaphase, anaphase, telophase."
}
```

Response `201`:

```json
{
  "id": 1,
  "title": "Cell cycle",
  "body": "Mitosis phases: prophase, metaphase, anaphase, telophase.",
  "created_at": "2026-12-06T20:00:00Z"
}
```

### `GET /notes`

List recent notes (newest first, max 100).

Response `200`:

```json
{
  "notes": [
    {
      "id": 1,
      "title": "Cell cycle",
      "body": "Mitosis phases: prophase, metaphase, anaphase, telophase.",
      "created_at": "2026-12-06T20:00:00Z"
    }
  ]
}
```

## curl examples

Start the server in one terminal:

```bash
python app.py --host 127.0.0.1 --port 8000 --db ./notes.db
```

Then in another terminal:

```bash
# Create a note
curl -i -X POST http://127.0.0.1:8000/notes \
  -H 'Content-Type: application/json' \
  -d '{"title":"Cell cycle","body":"Mitosis phases: prophase, metaphase, anaphase, telophase."}'

# List notes
curl -i http://127.0.0.1:8000/notes

# Example validation error (missing body)
curl -i -X POST http://127.0.0.1:8000/notes \
  -H 'Content-Type: application/json' \
  -d '{"title":"Only title"}'
```

## Tests

Run integration/unit tests (from `stack-atlas/api/`):

```bash
python -m unittest -v
```

The tests start a real local HTTP server on an ephemeral loopback port and use a temporary SQLite database.
