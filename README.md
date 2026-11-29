# StorePlus

A modern, social-commerce inspired **Store Discovery & 5-Star Rating Platform** with Role-Based Access Control (`System Administrator`, `Normal User`, and `Store Owner`), built with **React**, **Tailwind CSS**, **Express.js**, **Prisma ORM**, and **Neon (PostgreSQL)**.

---

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express.js, Zod, JSON Web Tokens (JWT), bcryptjs
- **Database & ORM:** Neon (Serverless PostgreSQL) + Prisma ORM

---

## Features by Role

### 1. System Administrator
- Dashboard overview with total counts of **Users**, **Stores**, and **Submitted Ratings**.
- Add new **Users** (`Normal User`, `System Administrator`, or `Store Owner`).
- Add new **Stores** (link an existing Store Owner or create a new Store Owner inline in a single transaction).
- Filterable & sortable (`asc`/`desc`) tables for **Stores** (`Name`, `Email`, `Address`, `Rating`) and **Users** (`Name`, `Email`, `Address`, `Role`).
- Inspect full **User Details** (automatically displays the Store Owner's average store rating if the user is a `STORE_OWNER`).

### 2. Normal User
- Public **Sign Up** and **Single Login** flow.
- Browse registered stores in **E-Commerce Card View** or **Sortable Table View**.
- Search stores by **Name** and **Address**, and sort by key fields.
- View each store's **Overall Rating** and your **Submitted Rating**, and submit or modify a rating (`1–5`).
- Update password after logging in.

### 3. Store Owner
- Dedicated analytics dashboard displaying the **Average Rating** of their store(s) and rating distribution.
- Sortable list of users who submitted ratings for their store (`Name`, `Email`, `Address`, `Rating`, `Date`).
- Update password after logging in.

---

## Validation Rules

- **Name (User & Store):** 20 to 60 characters
- **Address:** Required, max 400 characters
- **Password:** 8 to 16 characters, at least 1 uppercase letter and 1 special character
- **Email:** Standard valid email format
- **Rating:** Integer from `1` to `5`

---

## Getting Started (Neon + Prisma Setup)

### 1. Configure Backend Environment
Copy `backend/.env.example` to `backend/.env` and fill in your Neon PostgreSQL URLs and a strong `JWT_SECRET`:

- **`DATABASE_URL` (Pooled):** Uses Neon's connection pooler (`-pooler` in the hostname, e.g. `ep-xxxx-pooler.region.aws.neon.tech`). Used by Prisma Client for runtime queries.
- **`DIRECT_URL` (Direct):** Connects directly to PostgreSQL (**without** `-pooler` in the hostname, e.g. `ep-xxxx.region.aws.neon.tech`). Required by `prisma migrate` because PgBouncer pooling does not support migration locks/DDL sessions.
  *(In Neon Console → **Connect**, toggle **Connection pooling** on for `DATABASE_URL` and off for `DIRECT_URL`.)*

### 2. Run Migrations, Seed & Start Backend
```powershell
cd backend
npm install
npx prisma validate
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

### Demo Accounts (from `npm run seed`)
| Role | Email | Password |
| --- | --- | --- |
| System Admin | `admin@storeplus.app` | `Admin@1234` |
| Store Owner | `owner.lumina@storeplus.app` | `Owner@1234` |
| Normal User | `alex.user@storeplus.app` | `User@12345` |

---

## Visual Assets (`frontend/public/images/`)

The UI integrates custom brand visuals at `frontend/public/images/` (`logo.png`, `hero-showcase.png`, `auth-visual.png`, `store-cover-1.png`, `store-cover-2.png`, `store-cover-3.png`, `empty-state.png`) and includes graceful styled fallbacks so the app renders cleanly out of the box.
