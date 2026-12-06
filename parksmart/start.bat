@echo off
cd /d %~dp0
docker compose up -d --wait
start "ParkSmart Backend" cmd /k "cd backend && mvn spring-boot:run"
cd frontend
if not exist node_modules call npm install
npm run dev
