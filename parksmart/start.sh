#!/usr/bin/env bash
# Starts MySQL, backend (:8080) and frontend (:5173). Needs Docker, Java 17+, Maven, Node 18+.
set -e
cd "$(dirname "$0")"
docker compose up -d --wait
(cd backend && mvn -q spring-boot:run) &
BACK=$!
trap "kill $BACK 2>/dev/null" EXIT
cd frontend
[ -d node_modules ] || npm install
npm run dev
