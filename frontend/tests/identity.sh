#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
export VITE_API_MODE=mock VITE_API_BASE_URL=https://api.example.test VITE_COGNITO_DOMAIN=https://login.example.test VITE_COGNITO_CLIENT_ID=solo VITE_COGNITO_USER_POOL_ID=ap-south-1_demo VITE_AUTH_REDIRECT_URL=http://localhost:5179/login
npm run build -- --outDir dist/identity
node_modules/.bin/vite preview --outDir dist/identity --port 5179 --strictPort
