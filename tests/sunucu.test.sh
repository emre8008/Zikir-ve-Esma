#!/bin/bash
# Erişim kurallarını geçici bir PostgreSQL'de sınar. Kullanım: bash tests/sunucu.test.sh (PostgreSQL 15+ gerekir)
set -euo pipefail
KOK=$(cd "$(dirname "$0")/.." && pwd)
BIN=${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin | tail -1)}
D=$(mktemp -d); K=""
if [ "$(id -u)" = 0 ]; then chown postgres "$D"; K="runuser -u postgres --"; fi
trap '$K "$BIN/pg_ctl" -D "$D/v" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$D"' EXIT
cd "$D"
$K "$BIN/initdb" -D "$D/v" -U postgres -A trust -E UTF8 >/dev/null
$K "$BIN/pg_ctl" -D "$D/v" -w -l "$D/gunluk" -o "-k $D -c listen_addresses=''" start >/dev/null
Q="psql -h $D -U postgres -X -q -v ON_ERROR_STOP=1"
# Supabase'in sağladığı ortamın küçük benzeri (yeni tablolara geniş varsayılan izin dahil)
$Q <<'S'
create role anon nologin; create role authenticated nologin;
create schema auth; grant usage on schema auth, public to anon, authenticated;
create table auth.users (id uuid primary key default gen_random_uuid(), email text unique, raw_user_meta_data jsonb, last_sign_in_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;
S
$Q -f "$KOK/sunucu/kurulum.sql"
$Q -f "$KOK/tests/sunucu.test.sql"
