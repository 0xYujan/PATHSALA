# A and I Pathshala Global

The company website for A and I Pathshala Global in Kathmandu: education programs, services, research, articles and enquiry forms.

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

The tables are created on the first start. API docs are at http://localhost:8000/docs.

### 3. Website

In a second terminal, from the project folder:

```bash
npm install
npm run dev
```

Open http://localhost:5173.

If the backend runs somewhere other than `http://localhost:8000`, create `.env.local` in the project folder:

```env
VITE_API_URL=http://localhost:8001
```

## Change the content

You do not need to edit any page to change its text.

| To change | Edit |
|---|---|
| Phone, email, address, social links | `src/data/site.js` |
| Services | `src/data/servicesData.js` |
| Education programs | `src/data/educationData.js` |
| Research areas, labs and papers | `src/data/researchData.js` |
| Incubation, internships, partnerships | `src/data/programsData.js` |
| Events, jobs, news | `src/data/communityData.js` |
| Team, timeline, projects | `src/data/companyData.js` |
| Learning paths, glossary | `src/data/knowledgeData.js` |
| Articles | `Backend/app/data/blog_posts.json`, then restart the backend |

Shared layout is in `src/components/ui.jsx`, forms in `src/components/EnquiryForm.jsx`, and colors and type in `src/index.css`.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/contact` | Save a message from any form |
| POST | `/subscribe` | Join the newsletter |
| DELETE | `/subscribe/{email}` | Leave the newsletter |
| GET | `/blogs` | List articles, with optional `?category=` |
| GET | `/blogs/{slug}` | Get one article |

## Before going live

- Set `CORS_ORIGINS` and `VITE_API_URL` to the real addresses.
- Add a privacy policy. The forms store names, email addresses and messages.
- `DELETE /subscribe/{email}` has no authentication, so anyone can unsubscribe any address.
- Run `npm audit` and update the packages it lists.
