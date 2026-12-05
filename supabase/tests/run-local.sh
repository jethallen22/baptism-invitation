#!/usr/bin/env bash
# Applies migrations to a throwaway local Postgres (with minimal Supabase stubs) and runs the smoke test.
# Usage: PGHOST=/tmp PGPORT=5432 PGUSER=postgres ./supabase/tests/run-local.sh   (uses a database named baptism_test)
set -euo pipefail
cd "$(dirname "$0")/.."
dropdb --if-exists baptism_test && createdb baptism_test
for f in tests/supabase_stub.sql migrations/0001_schema.sql migrations/0002_rls.sql migrations/0003_functions.sql migrations/0004_storage.sql migrations/0005_drop_dietary.sql migrations/0006_drop_gift_price.sql migrations/0007_portrait_url.sql migrations/0008_celebrant_photos.sql seed.sql; do
  psql -d baptism_test -v ON_ERROR_STOP=1 -q -f "$f"
done
psql -d baptism_test -v ON_ERROR_STOP=1 -q -f tests/smoke_test.sql
echo "Smoke test passed."
