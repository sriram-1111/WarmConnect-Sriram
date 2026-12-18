#!/usr/bin/env bash
set -euo pipefail
: "${HOSTED_ORIGIN:?Missing independent Amplify origin}"
: "${VITE_API_BASE_URL:?Missing API origin}"
curl -fsS "$VITE_API_BASE_URL/health" | node -e "process.stdin.on('data',s=>{if(JSON.parse(s).data.status!=='ok')process.exit(1)})"
[[ "$(curl -sS -o /dev/null -w '%{http_code}' "$VITE_API_BASE_URL/me")" == 401 ]]
curl -fsS -X OPTIONS -H "Origin: $HOSTED_ORIGIN" -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: authorization,content-type,idempotency-key' -D - "$VITE_API_BASE_URL/donations" | tr -d '\r' | grep -iFx "access-control-allow-origin: $HOSTED_ORIGIN"
for path in / /login /ngo /volunteer /donor /recipient; do
  curl -fsS "$HOSTED_ORIGIN$path" | grep -F 'id="root"' >/dev/null
done
echo 'Health, unauthenticated rejection, preflight and SPA routes passed.'
