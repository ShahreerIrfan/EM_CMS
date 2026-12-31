#!/bin/sh
set -e

echo "Applying pending database migrations..."
npx prisma db migrate --no-advance-ref

echo "Starting server..."
exec node server.js
