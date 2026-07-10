# Ledger — AI Excel & CSV Analytics Platform

A full-stack analytics platform: upload an Excel/CSV file, get automatic data
cleaning checks, summary statistics, smart charts, a correlation matrix, and
an AI insights chat grounded in your data — all behind real user accounts.

```
backend/    Django + DRF API (auth, file storage, pandas analysis, Claude API insights)
frontend/   React + Vite + Tailwind dashboard UI
```

Both halves have been installed, migrated, built, and smoke-tested end to end
(register → login → upload → summary/stats/charts) before being handed to you.

---

## 1. Backend setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# open .env and set:
#   SECRET_KEY        — any random string
#   ANTHROPIC_API_KEY — your key from console.anthropic.com (needed for the AI chat panel)

python manage.py migrate
python manage.py createsuperuser   # optional, for /admin/
python manage.py runserver
```

The API is now at `http://localhost:8000/api/`. Admin panel at `/admin/`.

Without `ANTHROPIC_API_KEY` set, everything works except the "Ask the data"
chat panel, which will return a clear message telling you to add the key.

## 2. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. It talks to the backend at
`http://localhost:8000/api` by default — override with a `.env` file
containing `VITE_API_URL=http://your-backend:8000/api` if needed.

## 3. Using it

1. Create an account, sign in.
2. Drop an `.xlsx`, `.xls`, or `.csv` file on the upload zone.
3. You land on the dashboard: summary cards, per-column statistics,
   histogram/box plot for any numeric column, bar/donut for any categorical
   column, and a correlation heatmap across numeric columns.
4. Multi-sheet workbooks get a sheet switcher.
5. Use the "Ask the data" panel on the right to ask questions in plain
   English — the assistant is given a compact statistical summary of your
   file (not the raw rows) and answers from that.

## What's real vs. what's a natural next step

**Implemented and tested:**
JWT auth (register/login/refresh), per-user file storage, pandas-based data
cleaning detection (missing values, duplicates, column types), summary
statistics, histograms, box plots, category breakdowns, correlation matrix,
multi-sheet support, AI chat with persisted history, a from-scratch UI.

**Deliberately not included** (each is its own project):
ML regression/classification pipeline, PDF/Word/PPT report export, Slack/
email/SMS notifications, Google/OAuth login, admin analytics dashboards,
Docker/CI deployment config. The backend is structured (DRF viewsets, a
clean `utils.py` analysis layer) so any of these can be added as new
endpoints without restructuring what's here.

## Project structure

```
backend/
  excel_analytics/       Django project settings, URLs
  analytics/
    models.py            UploadedFile, ChatMessage
    utils.py             pandas analysis: summary, stats, histograms, correlation
    views.py             DRF API views (auth, upload, analysis, AI insights)
    serializers.py
    urls.py
frontend/
  src/
    pages/                Login, Register, FilesHome, Dashboard
    components/            Navbar, SummaryCards, StatsTable, Charts, AIChat
    api.js                 axios client with JWT refresh handling
```
