# HireLens — Candidate Screening Platform

A simplified platform for recruiters to manage jobs and applications, and for candidates to browse jobs and apply.

## Tech Stack

- **Backend:** FastAPI + SQLAlchemy + Alembic
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Database:** PostgreSQL (via Docker)

## Features

**Recruiter**
- Create, view, edit jobs
- Close a job (stops accepting applications)
- Review applications per job
- Update candidate application status (applied → under review → shortlisted / rejected / hired)

**Candidate**
- View open jobs
- Apply with name, email, and resume URL
- Track application status by email

## Project Structure
HireLens/  
├── backend/ # FastAPI app   
│ ├── app/  
│ │ ├── main.py  
│ │ ├── models.py  
│ │ ├── schemas.py  
│ │ ├── database.py  
│ │ ├── config.py  
│ │ └── routers/  
│ ├── alembic/ # DB migrations  
│ └── db/schema.sql # reference SQL schema   
├── frontend/ # Next.js app  
│ └── src/app/  
│ ├── recruiter/jobs/ # recruiter views  
│ ├── jobs/ # candidate: browse + apply  
│ └── track/ # candidate: track status  
└── docker-compose.yml # Postgres container  

## Setup

### 1. Start the database
```bash
docker compose up -d
```

### 2. Backend
```bash
cd backend
python -m venv venv
source venv/Scripts/activate   # Windows Git Bash
pip install -r requirements.txt
cp .env.example .env           # or create .env manually, see below
alembic upgrade head
uvicorn app.main:app --reload
```
Backend runs at `http://localhost:8000`. API docs at `http://localhost:8000/docs`.

**.env**
DATABASE_URL=postgresql://hirelens:hirelens_pass@localhost:5432/hirelens_db

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:3000`.

**.env.local**
NEXT_PUBLIC_API_URL=http://localhost:8000

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | /jobs | Create a job |
| GET | /jobs | List all jobs |
| GET | /jobs/{id} | Get a job |
| PUT | /jobs/{id} | Update a job |
| PATCH | /jobs/{id}/close | Close a job |
| POST | /jobs/{id}/applications | Apply to a job |
| GET | /jobs/{id}/applications | List applications for a job |
| PATCH | /applications/{id}/status | Update application status |
| GET | /applications/track?email= | Track applications by candidate email |

## Design Decisions & Trade-offs

- **No authentication:** given the scope and time budget, recruiter and candidate roles are selected via UI navigation rather than login. In a production version, this would be replaced with JWT-based auth and role-based access control.
- **Candidates tracked by email, not accounts:** keeps the candidate flow frictionless. A production version might send a confirmation link/token per application instead.
- **Status transitions are not strictly enforced:** a recruiter can set any status in any order via the dropdown. Adding a formal state machine (e.g., disallowing "hired" → "applied") would be a natural next step.
- **No pagination:** job and application lists are fetched in full. Fine for the scope of this exercise; would need pagination for production scale.

## What I'd Add With More Time

- Authentication (JWT) and role-based access
- Pagination and search/filtering on job and application lists
- Email notifications on status change
- Resume file upload instead of URL-only
- Automated tests (pytest for backend, Playwright/RTL for frontend)
