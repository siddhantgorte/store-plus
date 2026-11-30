# StorePlus

A modern, social-commerce inspired **Store Discovery & 5-Star Rating Platform** with Role-Based Access Control (`System Administrator`, `Normal User`, and `Store Owner`), built with **React**, **Tailwind CSS**, **Express.js**, **Prisma ORM**, and **Neon (PostgreSQL)**.

---

## Live Deployment

- **Frontend (Vercel):** https://store-plus-frontend.vercel.app
- **Backend API (Render):** https://store-plus-3glv.onrender.com
- **API Health Check:** https://store-plus-3glv.onrender.com/api/health

---

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS v4, React Router, Axios, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express.js v5, Zod, JSON Web Tokens (JWT), bcryptjs
- **Database & ORM:** Neon (Serverless PostgreSQL) + Prisma ORM

---

## Features by Role

### 1. System Administrator
- Dashboard overview with total counts of **Users**, **Stores**, and **Submitted Ratings**.
- Add new **Users** (`Normal User`, `System Administrator`, or `Store Owner`).
- Add new **Stores** (link an existing Store Owner or create a new Store Owner inline in a single transaction, with an optional Store Banner image upload or URL).
- Filterable & sortable (`asc`/`desc`) tables for **Stores** (`Name`, `Email`, `Address`, `Rating`) and **Users** (`Name`, `Email`, `Address`, `Role`).
- Inspect full **User Details** (automatically displays the Store Owner's average store rating if the user is a `STORE_OWNER`).

### 2. Normal User
- Public **Sign Up** and **Single Login** flow.
- Browse registered stores in **E-Commerce Card View** or **Sortable Table View**.
- Search stores by **Name** and **Address**, and sort by key fields.
- View each store's **Overall Rating** and your **Submitted Rating**, and submit or modify a rating (`1–5`).
- Update password after logging in via **Update Password**.

### 3. Store Owner
- Dedicated analytics dashboard displaying the **Average Rating** of their store(s) and 5★–1★ rating distribution.
- Sortable list of customers who submitted ratings for their store (`Customer Name`, `Submitted Rating`, `Last Updated` — customer email and address are abstracted for user privacy).
- Update password after logging in via **Update Password**.

---

## Validation Rules

- **Name (User & Store):** 20 to 60 characters
- **Address:** Required, max 400 characters
- **Password:** 8 to 16 characters, at least 1 uppercase letter and 1 special character
- **Email:** Standard valid email format
- **Rating:** Integer from `1` to `5`

---

## Project Structure

```text
StorePlus/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── scripts/
│   │   └── verify-api.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── prisma.config.ts
├── frontend/
│   ├── public/images/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
└── README.md
```

---

## API Overview

| Group | Endpoints | Access |
| --- | --- | --- |
| Health | `GET /api/health` | Public |
| Auth | `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/auth/password` | Public / Authenticated |
| Admin | `GET /api/admin/dashboard`, `GET /api/admin/users`, `GET /api/admin/users/:id`, `POST /api/admin/users`, `GET /api/admin/stores`, `POST /api/admin/stores` | `ADMIN` |
| Stores | `GET /api/stores`, `POST /api/stores/:storeId/rating`, `PUT /api/stores/:storeId/rating` | Authenticated / `USER` |
| Owner | `GET /api/owner/dashboard` | `STORE_OWNER` |

---

## Local Development Setup

### 1. Backend Environment (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in your Neon PostgreSQL URLs and a strong `JWT_SECRET`:

- **`DATABASE_URL` (Pooled):** Uses Neon's connection pooler (`-pooler` in the hostname, e.g. `ep-xxxx-pooler.region.aws.neon.tech`). Used by Prisma Client for runtime queries.
- **`DIRECT_URL` (Direct):** Connects directly to PostgreSQL (**without** `-pooler` in the hostname, e.g. `ep-xxxx.region.aws.neon.tech`). Required by `prisma migrate` because PgBouncer pooling does not support migration locks/DDL sessions.
  *(In Neon Console → **Connect**, toggle **Connection pooling** on for `DATABASE_URL` and off for `DIRECT_URL`.)*

### 2. Migrate, Seed & Start Backend
```powershell
cd backend
npm install
npx prisma validate
npx prisma generate
npx prisma migrate dev
npm run seed
npm run dev
```

### 3. Configure & Start Frontend
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

### Demo Accounts (from `npm run seed`)
| Role | Email | Password |
| --- | --- | --- |
| System Admin | `admin@storeplus.app` | `Admin@1234` |
| Store Owner | `owner.lumina@storeplus.app` | `Owner@1234` |
| Normal User | `alex.user@storeplus.app` | `User@12345` |

---

## Deployment Guide (Render + Vercel)

### Backend on Render (Web Service)
- **Root Directory:** `backend`
- **Build Command:** `npm install && npx prisma generate && npx prisma migrate deploy`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `DATABASE_URL` (Neon pooled URL)
  - `DIRECT_URL` (Neon direct URL)
  - `JWT_SECRET` (strong random string)
  - `JWT_EXPIRES_IN=7d`
  - `CLIENT_URL` (your Vercel frontend URL, e.g. `https://store-plus-frontend.vercel.app`)

### Frontend on Vercel
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Configured via `frontend/vercel.json`
- **Environment Variables:**
  - `VITE_API_URL` (your Render backend URL + `/api`, e.g. `https://store-plus-3glv.onrender.com/api`)

---

## Visual Assets (`frontend/public/images/`)

The UI integrates custom brand visuals at `frontend/public/images/` (`logo.png`, `hero-showcase.png`, `auth-visual.png`, `store-cover-1.png`, `store-cover-2.png`, `store-cover-3.png`, `empty-state.png`) and includes graceful styled fallbacks so the app renders cleanly out of the box.
