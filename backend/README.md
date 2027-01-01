# Alpha Store Backend (FastAPI)

FastAPI service for Alpha Store.

## Setup

### Using `venv` + `pip`

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

### Run Development Server

```powershell
uvicorn app.main:app --reload --port 8000
```

- Health check: `http://localhost:8000/health`
- API v1 ping: `http://localhost:8000/api/v1/ping`
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Structure

```text
backend/
├── app/
│   ├── api/
│   │   └── v1/
│   │       └── router.py   # API v1 routes
│   ├── core/
│   │   └── config.py       # Environment settings
│   └── main.py             # FastAPI app factory & CORS
├── .env.example
├── pyproject.toml
├── requirements.txt
└── README.md
```
