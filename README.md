# Reservia — Dynamic Multi-Service Booking Platform

Full-stack reservation website for **Barber Shops**, **Hotels**, and **Function Halls** with user registration/login, dynamic database-driven listings, booking management, and a full Admin CRUD dashboard.

## Project Structure

```text
/
├── src/                      # React + Vite + TypeScript frontend
├── server.ts                 # Live preview Express API (same REST contract as Django)
├── server/                   # Local JSON-backed store & auth helpers for preview
├── vercel.json               # Vercel deployment config for React frontend
└── backend/                  # Complete Django 5 + DRF + MySQL backend for Vercel
    ├── api/index.py          # Vercel Python WSGI entrypoint
    ├── vercel.json           # Vercel config for Django backend
    ├── requirements.txt      # Python packages (Django, DRF, PyMySQL, JWT, CORS)
    ├── reservia_api/         # Django settings, URLs, WSGI
    ├── bookings/             # Models, Serializers, Auth, Permissions, Views, Seed command
    └── database/
        └── mysql_schema.sql  # MySQL 8.0+ schema and sample seed data
```

## 1. Run Locally

### Frontend + Live Preview API
```bash
npm install
npm run dev
```

### Django + MySQL Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env      # Fill in your MySQL DB credentials
python manage.py makemigrations bookings
python manage.py migrate
python manage.py seed_services
python manage.py runserver 8000
```

Then set `VITE_API_BASE_URL=http://localhost:8000` in your root `.env` to point the React frontend at your local Django + MySQL server.

## 2. Create a Cloud MySQL Database
1. Sign up on **Railway**, **Aiven**, or **TiDB Cloud** and create a free MySQL database.
2. Copy the connection details: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
3. Optionally run `backend/database/mysql_schema.sql` or execute Django migrations against it.

## 3. Push to GitHub & Deploy Both to Vercel

### Push Code to GitHub
```bash
git init
git add .
git commit -m "Initial commit: Reservia React + Django + MySQL booking platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Deploy Backend (Django) to Vercel
1. Go to **Vercel** → **Add New Project** → select your GitHub repo.
2. Set **Root Directory** to `backend`.
3. Add Environment Variables from `backend/.env.example`:
   - `DJANGO_SECRET_KEY`
   - `ALLOWED_HOSTS` (`.vercel.app`)
   - `CORS_ALLOWED_ORIGINS` (your deployed frontend Vercel URL)
   - `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_SSL=true`
4. Click **Deploy** and copy the backend URL (e.g. `https://reservia-api.vercel.app`).

### Deploy Frontend (React) to Vercel
1. Go to **Vercel** → **Add New Project** → import the **same** GitHub repo.
2. Keep **Root Directory** as `./` (uses root `vercel.json`).
3. Add Environment Variable:
   - `VITE_API_BASE_URL=https://reservia-api.vercel.app`
4. Click **Deploy**.
5. Copy the frontend URL and add it to `CORS_ALLOWED_ORIGINS` in the backend Vercel project (then redeploy backend once).

## 4. First Admin Setup
- When `ADMIN_EMAIL` / `ADMIN_PASSWORD` are not configured in environment variables, open the **Sign In** dialog and choose **Setup Admin Account** to securely claim the first administrator account. Once created, the setup route automatically locks.
- For Django production, you can also run `python manage.py createsuperuser` and access both the React Admin Panel and `/admin/`.
