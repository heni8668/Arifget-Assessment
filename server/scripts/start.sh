#!/bin/sh
# Migrate, load the idempotent demo seed, then hand PID 1 to the API server.
set -e
node dist/db/migrate.js latest
node dist/db/migrate.js seed
exec node dist/server.js
