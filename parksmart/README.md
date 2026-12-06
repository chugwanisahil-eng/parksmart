# ParkSmart (frontend + backend, connected)

```
parksmart/
  backend/    Spring Boot 3 + MySQL  -> http://localhost:8080/api
  frontend/   React + Vite           -> http://localhost:5173  (.env already set: VITE_USE_MOCK_API=false)
  docker-compose.yml  (MySQL)
  start.sh / start.bat
```

1. Copy your existing `src/` folder into `frontend/src/` (it was not in the upload).
2. Run `./start.sh` (Windows: `start.bat`). Open http://localhost:5173.

Manual: `docker compose up -d`, then `cd backend && mvn spring-boot:run`, then `cd frontend && npm install && npm run dev`.
