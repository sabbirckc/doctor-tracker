# Doctor Tracker — Admin Portal (Frontend)

## Description

**Doctor Tracker** is a secure, performance-optimized administrative web application built with Next.js, Tailwind CSS, shadcn/ui, and TanStack Query that enables healthcare administrators to manage doctors, track their corresponding patients, and monitor clinic activity through real-time analytics. Designed with a decoupled REST architecture backed by Express 5 and MongoDB, it delivers fast server-side search, multi-criteria filtering, pagination, and interactive Recharts visualizations across both desktop and mobile devices.

---

## Setup Guide

### Prerequisites
- Node.js 20+
- Running backend server (`doctor-tracker-server`) connected to MongoDB Atlas

### 1. Clone & Install
```bash
git clone https://github.com/sabbirckc/doctor-tracker.git
cd doctor-tracker
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the project root:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Admin Credentials
Seeded via `npm run seed` in `doctor-tracker-server`:
- **Email:** `admin@doctortracker.com`
- **Password:** `Admin@123`

---

## System Architecture

Doctor Tracker uses a **decoupled full-stack architecture** where the Next.js frontend communicates with a standalone Express 5 REST API over JSON with `HttpOnly` JWT cookies:

```mermaid
flowchart LR
    Browser["Browser (Desktop / Mobile)"]
    Next["Next.js 16 App Router<br/>Proxy + TanStack Query + shadcn/ui"]
    Express["Express 5 REST API<br/>Helmet + CORS + Zod + JWT Auth"]
    Mongo["MongoDB Atlas<br/>Indexed Collections + Aggregations"]

    Browser -->|UI & Navigation| Next
    Next -->|REST + HttpOnly Cookie| Express
    Express -->|Native MongoDB Driver| Mongo
```

### Key Data Flow
1. **Route Protection:** `proxy.ts` performs optimistic cookie redirects on `/`, `/dashboard`, `/doctors`, and `/patients`, while `ProtectedRoute` + `AuthProvider` verify active sessions against `GET /api/auth/me`.
2. **Server-Side Queries:** All search, date-range, specialization, hospital, condition, and doctor filters execute on MongoDB using compound and text indexes, returning paginated responses.
3. **Analytics:** The Dashboard calls a single `GET /api/dashboard/stats?days=30` endpoint powered by parallel MongoDB Aggregation Pipelines (`$lookup`, `$group`, `$dateToString`).

---

## Technical Decisions

### 1. Why TanStack Query over Redux / Context API for Server State
- **Problem:** Managing paginated lists of doctors, patients, filter options, and dashboard aggregations manually in React Context or Redux leads to boilerplate, stale caches, loading flicker during page switches, and unnecessary component re-renders.
- **Decision:** We used React Context strictly for lightweight **authentication session state** (`AuthProvider`), and **TanStack Query** for all server state (`doctors`, `patients`, `doctor-patients`, `dashboard-stats`).
- **Impact:** Built-in caching (`staleTime`), `keepPreviousData` for flicker-free pagination, debounced search queries (`useDebounce`), and targeted cache invalidation after mutations keep the UI fast and predictable.

### 2. Why Native MongoDB Driver + Compound Indexes + Aggregation Pipelines
- **Problem:** Fetching raw documents and filtering/counting in JavaScript does not scale and causes full collection scans (`COLLSCAN`).
- **Decision:** On the Express backend, we used the **native `mongodb` driver** directly with explicit indexes (`{ specialization: 1, createdAt: -1 }`, `{ doctorId: 1, createdAt: -1 }`, `{ condition: 1, createdAt: -1 }`, unique `email`, and text indexes) plus MongoDB **Aggregation Pipelines** for `$lookup` patient counts and dashboard timelines.
- **Impact:** Lean, transparent queries with zero ORM overhead, fast indexed sorting/filtering, and single-round-trip analytics for dashboard charts.

---

## Visual Evidence

> Replace the placeholders below with your screenshots after running the app locally or on your deployed URL.

### Desktop Views
- **Login Page:** `![Login Desktop](./public/screenshots/login-desktop.png)`
- **Admin Dashboard & Charts:** `![Dashboard Desktop](./public/screenshots/dashboard-desktop.png)`
- **Doctors Directory & Filters:** `![Doctors Desktop](./public/screenshots/doctors-desktop.png)`
- **Patients Management:** `![Patients Desktop](./public/screenshots/patients-desktop.png)`

### Mobile Views
- **Mobile Navigation Drawer & Dashboard:** `![Dashboard Mobile](./public/screenshots/dashboard-mobile.png)`
- **Doctors / Patients Table (Responsive):** `![Doctors Mobile](./public/screenshots/doctors-mobile.png)`

---

## Repositories & Links
- **Frontend Repository:** https://github.com/sabbirckc/doctor-tracker
- **Backend Repository:** https://github.com/sabbirckc/doctor-tracker-server
- **Live Demo URL:** *(Add your Vercel deployment URL here)*
