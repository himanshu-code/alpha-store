# Alpha Store

Monorepo containing the Next.js storefront and FastAPI backend.

## Structure

- `frontend/` — Next.js App Router storefront UI
- `backend/` — FastAPI backend service

## Getting Started

### Frontend

```powershell
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

Open [http://localhost:8000/docs](http://localhost:8000/docs) for interactive API documentation.
