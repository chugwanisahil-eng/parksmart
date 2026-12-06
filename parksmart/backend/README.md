# ParkSmart Backend (Spring Boot 3 + MySQL)

Implements the contract in `BACKEND_HANDOFF.md`. Base URL: `http://localhost:8080/api`.

## Run
```bash
docker compose up -d          # MySQL 8 on :3306 (or use your own; see env vars below)
mvn spring-boot:run           # Java 17+, Maven 3.9+
```
Tables are auto-created (`ddl-auto=update`) and a 40-bay layout plus ~30 days of demo history is seeded on first start
(disable with `SEED_DEMO_DATA=false`).

Env vars: `DB_HOST DB_PORT DB_NAME DB_USER DB_PASSWORD CORS_ORIGINS SEED_DEMO_DATA`.

## Connect the frontend
```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_USE_MOCK_API=false
```

## Design notes
- Fee is computed only on the server (`FeeCalculator`): within grace period free; else `max(minimumFee, hourlyRate × ceil(min/60))`.
- Entry uses `@Transactional` + `SELECT … FOR UPDATE` on the slot row (plus `@Version`) to prevent double allocation.
- Exit confirm locks the session row, re-computes the fee, completes the session, frees the slot.
- Plates normalized server-side (trim, spaces→`-`, uppercase). History `page` is 1-based.
- Day buckets (today / week / month) use UTC.
- Errors use `{status, code, message, timestamp}`: `NO_SLOTS_AVAILABLE`, `ALREADY_PARKED`, `VEHICLE_NOT_FOUND`,
  `SESSION_NOT_FOUND`, `SESSION_MISMATCH`, `ALREADY_COMPLETED`, `CATEGORY_DISABLED`, `INVALID_PLATE`, `VALIDATION_ERROR`, `INVALID_RANGE`.
