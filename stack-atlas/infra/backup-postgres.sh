#!/usr/bin/env bash
#
# Logical PostgreSQL backup with gzip compression and age-based retention.
#
# Restore into a scratch database first (never over the live one):
#   createdb -h 127.0.0.1 -U tracewise tracewise_restore
#   gunzip -c /var/backups/tracewise/tracewise-20260101T030000Z.sql.gz \
#     | psql -h 127.0.0.1 -U tracewise -d tracewise_restore
#   # Compare row counts, then promote or repeat into the target database.
#
# Authentication comes from PGPASSWORD, ~/.pgpass, or a service file. This
# script never accepts or stores a password argument.
#
# Environment:
#   PGHOST, PGPORT, PGDATABASE, PGUSER  connection target
#   BACKUP_DIR                          destination (default /var/backups/tracewise)
#   RETENTION_DAYS                      delete dumps older than this (default 14)

set -euo pipefail

umask 077

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGDATABASE:?PGDATABASE is required}"
: "${PGUSER:?PGUSER is required}"
: "${BACKUP_DIR:=/var/backups/tracewise}"
: "${RETENTION_DAYS:=14}"

command -v pg_dump >/dev/null 2>&1 || {
    echo "backup: pg_dump is not installed or not on PATH" >&2
    exit 1
}

mkdir -p "$BACKUP_DIR"

timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
target="$BACKUP_DIR/${PGDATABASE}-${timestamp}.sql.gz"
partial="${target}.partial"

cleanup() {
    rm -f "$partial"
}
trap cleanup EXIT

# pipefail makes a failed pg_dump fail the whole pipeline even though gzip
# would otherwise exit successfully on empty input.
pg_dump \
    --host="$PGHOST" \
    --port="$PGPORT" \
    --username="$PGUSER" \
    --dbname="$PGDATABASE" \
    --format=plain \
    --no-owner \
    --no-privileges \
    | gzip -9 > "$partial"

# A truncated gzip file must never be promoted to a real backup.
gzip -t "$partial"

mv "$partial" "$target"
chmod 600 "$target"
sha256sum "$target" > "${target}.sha256"

# Retention: only files older than RETENTION_DAYS are removed. Keep at least
# one copy off the host (object storage or another machine) for real recovery.
find "$BACKUP_DIR" -type f -name '*.sql.gz' -mtime +"$RETENTION_DAYS" -delete
find "$BACKUP_DIR" -type f -name '*.sql.gz.sha256' -mtime +"$RETENTION_DAYS" -delete

echo "backup written: $target"
