# FindMyPart

AI-powered industrial B2B spare-parts discovery platform connecting factory maintenance and procurement teams with nearby manufacturers, dealers, suppliers, and repair shops.

## Implemented Parts

- **Part 1 (Project Foundation):** React + Vite + Tailwind CSS frontend, modular Flask + Flask-SQLAlchemy backend, SQLite connectivity, CORS configuration, environment templates, and public `GET /api/health`.
- **Part 2 (UI/UX Development):** Industrial B2B Landing Page, Dashboard, Find My Part, Nearby Suppliers, My Inventory, My Requests, Verification, Analytics, and Settings views.
- **Part 3 (Clerk Authentication & User Management):** `@clerk/react` + `clerk-backend-api` verification, SQLite `User` and `BusinessProfile` models linked by `clerk_id`, 5-step onboarding, `/api/users/me`, `/api/business/profile`, and backend-enforced role/capability permissions.
- **Part 4 (Spare Part Database & Unique ID System):** `PartCategory` (12 initial industrial categories), `PartSequence`, and `Part` tables with atomic sequential `PL-{CATEGORY_CODE}-{5_DIGIT}` IDs, duplicate MPN handling, `/api/parts` endpoints, 5 seeded demonstration catalogue entries, and the React Spare Part Catalogue page.

## Setup & Run Instructions

### 1. Backend (Flask + SQLite + Clerk)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
Copy-Item .env.example .env
# Set CLERK_SECRET_KEY in backend/.env
$env:FLASK_APP="run.py"
.\.venv\Scripts\flask.exe db upgrade
.\.venv\Scripts\python.exe run.py
```

The backend runs on `http://127.0.0.1:5000` (and `http://localhost:5000`).

### 2. Frontend (React + Vite + Tailwind CSS + Clerk)

```powershell
cd frontend
npm install
npm install @clerk/react
Copy-Item .env.example .env
# Set VITE_CLERK_PUBLISHABLE_KEY in frontend/.env
npm run dev
```

The frontend runs on `http://127.0.0.1:5173` (and `http://localhost:5173`).

## API Endpoints

- `GET /api/health` (public) — verifies backend and SQLite connectivity (`SELECT 1`).
- `POST /api/users/onboarding`, `GET/PATCH /api/users/me`, `GET/PATCH /api/business/profile` (Clerk Bearer token).
- `GET /api/parts/categories` — returns all 12 standardized spare-part categories.
- `GET /api/parts` — lists spare parts with search (`q` across name, Part ID, manufacturer, model) and `category` filter.
- `GET /api/parts/<part_code>` — returns complete spare-part details.
- `POST /api/parts` (Clerk Bearer token) — validates, checks duplicates, allocates unique `PL-{CODE}-{SEQ}` ID, and saves to SQLite.
- `PATCH /api/parts/<part_code>` (Clerk Bearer token, creator-authorized) — updates part specifications.
