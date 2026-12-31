# A and I Pathshala Global

The company website for A and I Pathshala Global in Kathmandu, with an admin panel at `/admin` for managing everything on it.

| Part | Built with |
|---|---|
| Website | React 18, Vite, Tailwind CSS 4, React Router |
| Backend | FastAPI, SQLAlchemy (async) |
| Database | PostgreSQL |

## Run it locally

You need Node 20 or later, PostgreSQL, and Python 3.11 or later.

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
# Gmail needs an app password: https://myaccount.google.com/apppasswords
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
| Messages | Read what people send through the forms, reply by email, add notes, archive, download as a spreadsheet, test the email alerts, check the spam |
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

`Backend/app/content/schema.py` describes every page and list. The admin forms and the checks on saving are both made from it, so a field added there appears in the admin panel. Show it on the website in the matching file in `src/pages`. Put its first value in `Backend/app/data/content.json`. The next start adds it to websites that are already running, without touching anything that was saved before.

Shared layout is in `src/components/ui.jsx`, the admin panel in `src/admin`, and type and spacing in `src/index.css`.

## Put it online

You need a server with [Docker](https://docs.docker.com/engine/install/) and a domain name that points to it. Ports 80 and 443 must be open.

```bash
git clone https://github.com/0xYujan/PATHSALA.git
cd PATHSALA
cp .env.example .env      # then fill it in
docker compose up -d --build
```

This starts the database, the website with its backend, and [Caddy](https://caddyserver.com), which gets the HTTPS certificate by itself. Then:

1. Open `https://your-domain/admin`, type the `SETUP_CODE` and create your owner account.
2. In Settings, Company details, check that the website address is right. Search engines and shared links use it.
3. Read the privacy policy under Pages and change anything that does not match how you work.
4. In Messages, send yourself a test email.
5. Add `https://your-domain/sitemap.xml` in [Google Search Console](https://search.google.com/search-console).

To update later: `git pull`, then `docker compose up -d --build`.

### Backups

These two commands save everything: the database and the uploaded files. Keep the copies on another computer.

```bash
docker compose exec -T db pg_dump -U postgres -Fc aipathsala > database.dump
docker compose cp app:/data/uploads ./uploads-backup
```

To put them back:

```bash
docker compose exec -T db pg_restore -U postgres -d aipathsala --clean < database.dump
docker compose cp ./uploads-backup/. app:/data/uploads
```

If you host the website and the backend separately instead, set `APP_ENV=production`, `SETUP_CODE`, `CORS_ORIGINS` and `COOKIE_SAMESITE` for the backend, and `VITE_API_URL` when you build the website. Shared links then show the same title and picture for every page.

## API

When the backend also serves the website, every address below starts with `/api`.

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
