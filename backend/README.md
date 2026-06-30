# AgriPulse AI — Backend API

Production-ready FastAPI backend with PostgreSQL + PostGIS, JWT auth, repository pattern, and Alembic migrations.

## Stack

- FastAPI + Uvicorn
- SQLAlchemy 2.0 + Alembic
- PostgreSQL + PostGIS (GeoAlchemy2)
- JWT (python-jose) + bcrypt (passlib)
- Repository Pattern + Service Layer

## Quick Start

### With Docker (recommended)

```bash
cd docker
docker compose up -d
```

Then run migrations and seed:

```bash
docker exec -it agripulse-api alembic upgrade head
docker exec -it agripulse-api python scripts/seed.py
```

API: http://localhost:8000/docs

### Local Development

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt

# Start PostgreSQL with PostGIS (or use docker compose db only)
alembic upgrade head
python scripts/seed.py
uvicorn app.main:app --reload --port 8000
```

## Default Accounts (after seed)

| Role   | Email                | Password      |
|--------|----------------------|---------------|
| Admin  | admin@agripulse.ai   | admin12345    |
| Farmer | farmer@agripulse.ai  | farmer12345   |

## API Modules

| Module | Prefix | Endpoints |
|--------|--------|-----------|
| Auth | `/api/v1/auth` | register, login, admin login, OTP, refresh, logout, password reset, email verify |
| Users | `/api/v1/users` | profile update |
| Farms | `/api/v1/farms` | CRUD, boundary, statistics |
| Crops | `/api/v1/crop-types`, `/farms/{id}/crops` | crop types, farm crops |
| Satellite | `/api/v1/farms/{id}/satellite` | analyze, images, timeline, latest |
| Predictions | `/api/v1/farms/{id}/predictions` | list, latest, run |
| Weather | `/api/v1/farms/{id}/weather` | current, forecast, history, rain |
| Irrigation | `/api/v1/farms/{id}/irrigation` | recommendations, calculate, water balance |
| Dashboard | `/api/v1/dashboard` | summary, health, alerts |
| Notifications | `/api/v1/notifications` | list, read, unread count |
| Reports | `/api/v1/reports` | list, generate, download |
| Jobs | `/api/v1/jobs` | list, status, cancel |
| Chatbot | `/api/v1/chatbot` | message, history |
| Admin | `/api/v1/admin` | users, farms, analytics, logs |

## Architecture

```
app/
├── api/v1/endpoints/     # FastAPI routers
├── core/                 # config, security, dependencies, responses
├── domain/enums.py       # shared enums
├── models/               # SQLAlchemy ORM models
├── repositories/         # data access layer (repository pattern)
├── services/             # business logic layer
├── schemas/              # Pydantic request/response models
├── utils/                # geo helpers
└── main.py               # FastAPI app entry
```

## Connect Frontend

Set in `frontend/.env`:

```
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8000/api/v1
```
