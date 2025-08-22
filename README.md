# Task Collaboration & Project Management Tool

Full-stack app with **FastAPI + PostgreSQL + React + WebSockets**.
- JWT auth (register/login)
- Projects and Tasks CRUD
- Kanban board with real-time updates via WebSockets
- Docker Compose for local dev (API, DB, Frontend)
- GitHub Actions CI (lint/test placeholder)

## Quickstart (Local, no Docker)

### Backend (FastAPI)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Create DB tables
export DATABASE_URL=sqlite:///./dev.db   # or use Postgres: postgresql+psycopg2://user:pass@localhost:5432/tasks
export JWT_SECRET=devsecret
uvicorn app.main:app --reload
```

API docs at: http://localhost:8000/docs

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
App at: http://localhost:5173 (VITE_API_URL defaults to http://localhost:8000)

## Quickstart (Docker)
```bash
docker compose up --build
```
- Frontend: http://localhost:5173
- API: http://localhost:8000

## Test Login Flow
1) Register: POST /auth/register {email, password}
2) Login: POST /auth/login {email, password} -> copy `access_token`
3) Use `Authorization: Bearer <token>` for protected endpoints (projects, tasks).

