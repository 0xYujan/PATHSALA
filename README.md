# A and I Pathshala Global

The company website for A and I Pathshala Global in Kathmandu, with an admin panel at `/admin` for managing everything on it.

| Part | Built with |
|---|---|
| Website | React 18, Vite, Tailwind CSS 4, React Router |
| Backend | FastAPI, SQLAlchemy (async) |
| Database | PostgreSQL |

## Run it locally

You need Node 18 or later, PostgreSQL, and Python 3.11 or 3.12. The pinned backend packages do not support Python 3.13.

### 1. Database

```bash
psql -U postgres -c "CREATE DATABASE aipathsala"
```

### 2. Backend

Create `Backend/.env`:

```env
DATABASE_URL=postgresql+asyncpg://YOUR_USER:YOUR_PASSWORD@localhost:5432/aipathsala
CORS_ORIGINS=http://localhost:5173

# Optional. Fill in all three to get an email for each new message.
SMTP_USER=
SMTP_PASS=
NOTIFY_EMAIL=
```

Then, from the project folder:

```bash
python3.12 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r Backend/requirements.txt
cd Backend
uvicorn app.main:app --reload --port 8000
```

The first start creates the tables and adds the website's content. Later starts never overwrite your changes. API docs are at http://localhost:8000/docs.

### 3. Website

In a second terminal, from the project folder:

```bash
npm install
npm run dev
```

Open http://localhost:5173. The admin panel is at http://localhost:5173/admin, and the first visit asks you to create the owner account.

If the backend runs somewhere other than `http://localhost:8000`, create `.env.local` in the project folder:

```env
VITE_API_URL=http://localhost:8001
```

## Admin panel

| Section | What you do there |
|---|---|
| Messages | Read what people send through the forms, reply by email, add notes, archive, download as a spreadsheet |
| Subscribers | See and remove newsletter sign-ups, download the list |
| Pages | Change the text, pictures, buttons, questions and search details of every page |
| Services, Education, Research, Programs, News and events, Company | Add, change, hide, reorder and delete services, courses, papers, articles, events, jobs, team members and more |
| Pictures and files | Upload pictures and PDFs |
| Settings | Company details, menu, footer, colors, form questions, small labels, redirects |
| Accounts | Add people. Owners can do everything. Editors can do everything except manage accounts. |

Saved changes show on the website straight away. The last 30 versions of each page and item are kept under "Earlier versions".

If nobody can sign in, set a new password from the `Backend` folder:

```bash
python -m app.admin reset-password someone@example.com
```

### Add a new field or list

`Backend/app/content/schema.py` describes every page and list. The admin forms and the checks on saving are both made from it, so a field added there appears in the admin panel. Show it on the website in the matching file in `src/pages`. The first content comes from `Backend/app/data/content.json`, which is only read for pages and items that were never added before.

Shared layout is in `src/components/ui.jsx`, the admin panel in `src/admin`, and type and spacing in `src/index.css`.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/contact` | Save a message from any form |
| POST | `/subscribe` | Join the newsletter |
| GET | `/content` | Everything the website shows, except articles |
| GET | `/blogs` | List articles, with optional `?category=` |
| GET | `/blogs/{slug}` | Get one article |
| GET | `/media/{file}` | Get an uploaded picture or PDF |
| Any | `/admin/...` | Used by the admin panel. Needs a signed-in account. |

## Before going live

- In `Backend/.env`, set `APP_ENV=production` and `SETUP_CODE` to a long random text. The first visit to `/admin` asks for that code, so that a stranger cannot create the owner account.
- Use HTTPS. In production the sign-in cookie is not sent without it.
- Set `CORS_ORIGINS` and `VITE_API_URL` to the real addresses. If the website and the backend are on unrelated domains, also set `COOKIE_SAMESITE=none`.
- Back up the database and the `Backend/uploads` folder, which holds uploaded files. `MEDIA_DIR` moves that folder.
- Add a privacy policy. The forms store names, email addresses and messages.
- Run `npm audit` and update the packages it lists.
