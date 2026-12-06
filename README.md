# 🚗 ParkSmart: Smart Parking Management System

ParkSmart is a full-stack parking management system. Operators can register vehicles entering and leaving, see live slot availability, calculate fees automatically, and review history and earnings reports.

- **Frontend:** React + TypeScript dashboard
- **Backend:** Java Spring Boot REST API
- **Database:** MySQL

---

## ✨ Features

- **Dashboard:** KPI cards, occupancy chart, revenue overview (weekly/monthly), recently parked vehicles, availability by vehicle type
- **Vehicle Entry:** validates the plate, auto-allocates a free slot of the right type, and shows a ticket
- **Vehicle Exit:** server-calculated duration, billable hours and fee, then checkout
- **Parking Slots:** visual layout by floor and zone, with filters by status and vehicle type
- **Parked Vehicles:** live table of active vehicles with search and filter
- **Parking History:** paginated, searchable, date-filtered, sortable, with a receipt view
- **Earnings:** daily revenue chart, revenue share by vehicle type, daily ledger
- **Settings:** facility info, vehicle categories, tariff rates, admin profile

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v4, React Router v7, Recharts, Lucide React |
| Backend | Java 17, Spring Boot 3, Spring Data JPA, Bean Validation, Lombok |
| Database | MySQL 8 |
| Build tools | npm (frontend), Maven (backend) |

---

## 📁 Project Structure

```
parksmart/
├── backend/                 Spring Boot REST API (http://localhost:8080/api)
│   ├── pom.xml
│   └── src/main/java/com/parksmart/
│       ├── web/             Controllers, CORS config, exception handling
│       ├── service/         Business logic (parking, reports, settings, seeding)
│       ├── repository/      Spring Data JPA repositories
│       ├── model/           JPA entities and enums
│       ├── dto/             Request/response records
│       └── util/            FeeCalculator, PlateUtil
├── frontend/                React app (http://localhost:5173)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/        API layer (api.ts, parkingService.ts, ...)
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml       Optional MySQL container
├── start.sh / start.bat     One-command start scripts
└── README.md
```

---

## 🏗 Architecture

```
Browser (React, :5173)
      │  HTTP / JSON
      ▼
Spring Boot API (:8080/api)
 Controller → Service → Repository → Entity
      │  JPA / SQL
      ▼
MySQL (:3306)
```

Key design decisions:

- **Server-side pricing.** The frontend never sends a fee. The backend calculates it at checkout.
- **No double booking.** Slot allocation uses a database transaction with a row lock (`SELECT ... FOR UPDATE`) plus optimistic versioning.
- **Fee rule.** Stays within the grace period are free. Otherwise the fee is `max(minimumFee, hourlyRate × ceil(minutes / 60))`.
- **Consistent errors.** All errors return `{ status, code, message, timestamp }`.

---

## ✅ Prerequisites

- [Java 17+](https://adoptium.net/)
- [Maven 3.9+](https://maven.apache.org/download.cgi)
- [Node.js 18+](https://nodejs.org/)
- [MySQL 8](https://dev.mysql.com/downloads/) **or** [Docker Desktop](https://www.docker.com/products/docker-desktop/)

---

## 🚀 Getting Started

### 1. Clone

```bash
git clone https://github.com/<your-username>/parksmart.git
cd parksmart
```

### 2. Database

**Option A: Docker**
```bash
docker compose up -d
```

**Option B: Local MySQL**
Make sure MySQL is running. The backend creates the `parksmart` database automatically.

### 3. Start the backend

```bash
cd backend
mvn spring-boot:run
```

With local MySQL, pass your password first.

Windows PowerShell:
```powershell
$env:DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```

Mac/Linux:
```bash
DB_PASSWORD=your_mysql_password mvn spring-boot:run
```

Wait for `Started ParkSmartApplication`. On first start, the tables and demo data are created.
Check it at http://localhost:8080/api/slots.

### 4. Start the frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

### One-command start (Docker users)

```bash
./start.sh        # Mac/Linux
start.bat         # Windows
```

---

## ⚙️ Configuration

### Frontend: `frontend/.env`

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_USE_MOCK_API=false
```

Set `VITE_USE_MOCK_API=true` to run the UI with in-memory mock data and no backend.

### Backend: environment variables

| Variable | Default | Purpose |
|---|---|---|
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_NAME` | `parksmart` | Database name |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | `root` | MySQL password |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed frontend origin |
| `SEED_DEMO_DATA` | `true` | Load demo slots and history on an empty database |

---

## 📡 API Endpoints

Base URL: `http://localhost:8080/api`

| Method | Path | Description |
|---|---|---|
| GET | `/slots` | All parking slots |
| POST | `/parking/entry` | Park a vehicle and allocate a slot |
| POST | `/parking/exit/calculate` | Preview duration and fee |
| POST | `/parking/exit/confirm` | Complete checkout and free the slot |
| GET | `/parking/active` | Currently parked vehicles |
| GET | `/parking/history` | Completed sessions (`search`, `startDate`, `endDate`, `sortOrder`, `page`, `pageSize`) |
| GET | `/dashboard/summary` | KPIs and availability by type |
| GET | `/dashboard/revenue?period=WEEKLY\|MONTHLY` | Revenue time series |
| GET | `/reports/earnings` | Earnings report (`startDate`, `endDate`) |
| GET / PUT | `/settings` | Read or update configuration |
| GET | `/notifications` | Recent notifications |
| PATCH | `/notifications/read-all` | Mark all as read |

**Example: park a vehicle**
```bash
curl -X POST http://localhost:8080/api/parking/entry \
  -H "Content-Type: application/json" \
  -d '{"vehicleNumber":"CA-842-KLM","vehicleType":"CAR"}'
```

**Error codes:** `NO_SLOTS_AVAILABLE`, `ALREADY_PARKED`, `VEHICLE_NOT_FOUND`, `SESSION_NOT_FOUND`, `SESSION_MISMATCH`, `ALREADY_COMPLETED`, `CATEGORY_DISABLED`, `INVALID_PLATE`, `VALIDATION_ERROR`, `INVALID_RANGE`

---

## 🧩 OOP Concepts Used

| Concept | Where |
|---|---|
| Encapsulation | Private fields with getters/setters in `model/` entities |
| Abstraction | Repository interfaces in `repository/` |
| Inheritance | `ApiException extends RuntimeException`; repositories extend `JpaRepository` |
| Polymorphism / interfaces | `DataSeeder implements CommandLineRunner`; `CorsConfig implements WebMvcConfigurer` |
| Composition | `ParkingSession` has a `ParkingSlot` |
| Enums | `VehicleType`, `SlotStatus`, `SessionStatus`, `RevenuePeriod` |
| Generics | `PaginatedResponse<T>` |
| Dependency injection | Constructor injection in all services and controllers |
| Single Responsibility | Separate controller, service, repository and model layers |

---

## 🔧 Troubleshooting

| Problem | Fix |
|---|---|
| `Access denied for user 'root'` | Set `DB_PASSWORD` to your MySQL password |
| `Communications link failure` | Start MySQL (service or `docker compose up -d`) |
| `Port 8080 already in use` | Stop the other app, or set `SERVER_PORT` |
| Frontend shows mock data | Check `frontend/.env`, then restart `npm run dev` |
| CORS error / `ERR_FAILED` | Open the app at exactly `http://localhost:5173` |
| `mvn` not recognized | Add Maven's `bin` folder to your PATH and open a new terminal |

---

## 🗺 Roadmap

- Authentication (Spring Security + JWT)
- Slot capacity management from Settings
- Docker image for the full stack
- Automated tests

---

## 👤 Author

**Your Name**
GitHub: [@your-username](https://github.com/your-username)
