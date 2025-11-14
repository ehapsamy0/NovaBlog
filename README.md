# NovaBlog – Full‑Stack Demo

NovaBlog is a small publishing platform built with **Django REST + React**. It ships with JWT authentication, author dashboards, analytics, comments, media uploads, and a polished blue-themed UI so you can explore or extend a realistic blog/CMS stack out of the box.

## Highlights

- **Django REST Framework** backend (SimpleJWT auth, filters, pagination).
- **React + TypeScript + Vite** frontend using React Query, Tailwind, and Recharts for live charts.
- **Comments, categories, tags, dashboards** – all seeded with demo data.
- **Media-ready**: post cover uploads, auto fallback image, `/media/` served in dev.
- **Docker + Make** quick start plus traditional local setup.
---

## Feature Snapshot

- Public blog list/detail with search, pagination, hero cards, comment form.
- Author dashboard: overview cards, posts-per-day line chart, category pie chart.
- Manage posts table with create/edit/delete, cover uploads, tag/category pickers.
- JWT auth (login/register/me), profile info from `/api/auth/me/`.
- Seed migrations populate demo users (`admin`, `author`), categories/tags, 20+ posts, and comments.

## Architecture

```mermaid
flowchart TD
    subgraph Client
        SPA[React SPA<br/>Vite + Tailwind + React Query]
    end

    subgraph Server
        API[Django REST API<br/>DRF + SimpleJWT]
        DB[(PostgreSQL / SQLite)]
        Media[(Media Files)]
    end

    SPA -->|HTTP / JSON + JWT| API
    API --> DB
    API --> Media
    SPA -->|cover images| Media
```

## Getting Started

### Requirements

- Python 3.12+
- Node.js 18+ / npm 9+
- Docker & Docker Compose (if using the quick-start path)

### Option A – Docker + Make (recommended)

```bash
make dev
```

This builds/starts backend, frontend, and Postgres. The backend entrypoint (`blog/start.sh`) automatically runs migrations before launching the dev server.  
Use `make down` to stop, `make logs` to tail combined logs, or `make up` to run detached.

| Make command   | Description                               |
| -------------- | ----------------------------------------- |
| `make dev`     | Build + run stack in foreground           |
| `make up`      | Start stack detached                      |
| `make down`    | Stop/remove containers                    |
| `make logs`    | Tail combined Docker logs                 |
| `make backend` | Run Django locally via `./start.sh`       |
| `make frontend`| Run Vite dev server locally               |

### Option B – Manual Setup

#### Backend

```bash
cd blog
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
./start.sh   # applies migrations + runs dev server

# (Manual alternative)
# python manage.py migrate
# python manage.py runserver 0.0.0.0:8000
```

Create `blog/.env` with your secrets:

```env
SECRET_KEY=change-me
DEBUG=1
POSTGRES_DB=blog_db
POSTGRES_USER=blog_user
POSTGRES_PASSWORD=blog_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
```

#### Frontend

```bash
cd frontend
npm install
npm run dev   # http://localhost:5173
```

Optional `frontend/.env` (defaults shown):

```env
VITE_BACKEND_BASE_URL=http://localhost:8000
VITE_MEDIA_BASE_URL=http://localhost:8000
```

The SPA expects the backend at `http://localhost:8000` locally (or `http://backend:8000` inside Docker). Media URLs are resolved through `VITE_MEDIA_BASE_URL`.

### Demo Accounts

| Role   | Username | Password    |
| ------ | -------- | ----------- |
| Admin  | `admin`  | `Admin123!` |
| Author | `author` | `Author123!` |

> Use these to explore the dashboard/author flows immediately. Feel free to create additional users via Django admin or the register API.

## Feature Map

- **Public blog** (`/blog`, `/posts/:slug`)
  - Search, filters (category/tag placeholders), pagination, hero cards with cover images.
  - Post detail with comments section (authenticated users can post).
- **Auth & dashboard**
  - JWT login form, protected routes via `ProtectedRoute`.
  - Dashboard cards + charts (posts per day, posts per category).
  - Manage posts list with pagination, edit/delete actions.
  - Post form with category/tag selectors (fed by `/api/posts/categories/` & `/api/posts/tags/`).
- **API endpoints (prefix `/api/`)**
  - `/posts/` list/create, `/posts/<slug>/` detail/update/delete.
  - `/posts/categories/`, `/posts/tags/` for taxonomy pickers.
  - `/comments/posts/<post_id>/comments/` for comment list/create.
  - `/auth/*` (register/login/refresh/me) via SimpleJWT.
  - `/dashboard/*` stats + chart data.

## How to Use

1. **Browse the public blog** (`/blog`)  
   - Use the hero search bar to filter posts and page through the feed.  
   - Click any card to open `/posts/:slug` and read comments.
2. **Authenticate**  
   - Open `/login`, use `admin/Admin123!` or `author/Author123!`, or register a new account.  
   - Tokens are stored in memory/localStorage via AuthContext + Axios interceptors.
3. **Comment**  
   - Authenticated users can submit comments under any post; React Query mutations auto-refetch the list.
4. **Manage posts** (`/posts/manage`)  
   - View paginated posts, edit/delete existing entries, or click **New Post** to open the PostForm.  
   - Categories/tags dropdowns pull from `/api/posts/categories/` and `/api/posts/tags/`. Cover uploads hit the same endpoint via multipart.
5. **Dashboard** (`/dashboard`)  
   - See overview cards, posts-per-day line chart, and category distribution pie chart.  
   - Data comes from `/api/dashboard/overview`, `/posts-per-day`, and `/posts-per-category`.

## Common Tasks & Maintenance

- **Reset database**: `rm blog/db.sqlite3 && cd blog && python manage.py migrate`.
- **Regenerate seed data**: `python manage.py migrate posts zero && python manage.py migrate` (reapplies seed migrations).
- **Collect static / media**:  
  - Dev already serves `/media/`. For prod, set `MEDIA_ROOT`/`MEDIA_URL` appropriately and use a proper web server or `django-storages`.
- **Run tests (future)**: add pytest/RTL suites; placeholder commands can be `python manage.py test` and `npm test`.
- **Environment tweaks**:  
  - Update `REST_FRAMEWORK["PAGE_SIZE"]` if you want more than 3 posts per page.  
  - Change `DEFAULT_COVER_IMAGE_URL` in `blog/blog/settings.py`.
- **Troubleshooting**:  
  - Ensure Node ≥18 for Vite; update `VITE_*` env vars if backend isn’t at localhost.  
  - If Docker compose can’t start, nuke volumes with `docker volume rm novablog_postgres_data`.

## Development Notes

- Media files are stored under `blog/media/`; `DEFAULT_COVER_IMAGE_URL` in settings is used when no cover was uploaded.
- DRF pagination is set to 3 items per page to make the demo easier to navigate.
- React Query handles caching + refetching; mutations invalidate relevant queries (e.g., author posts after create/delete).
- Recharts powers the dashboard graphs; if you change chart endpoints, adjust `DashboardPage` accordingly.

Happy hacking! Feel free to extend the models, swap in Postgres, or hook up CI—this project is meant as a solid starting point for a blog/CMS proof-of-concept.
