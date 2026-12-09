# Novus Driving School — Full-Stack Website & Local SEO Platform

Complete React + TypeScript + Vite frontend, Node.js + Express REST API, persistent SQLite database, 19-module Admin CMS Dashboard, and verified 20 km Local SEO implementation for **Novus Driving School** (`Leeds Rd, Harrogate HG2 8AY, United Kingdom`).

---

## Verified Business Profile

- **Business Name:** Novus Driving School (`NOVUS DRIVING SCHOOL`)
- **Base Address:** Leeds Rd, Harrogate HG2 8AY, United Kingdom (`53.9820173, -1.5358488`)
- **Phone / WhatsApp:** `+44 7706 900297` (`07706 900297`)
- **Google Maps Rating:** `5.0 / 5.0` (7 verified reviews)
- **Tuition Fleet:** Metallic Orange Renault Captur (Manual) & White Vauxhall Corsa (Automatic)
- **Local Driving Test Centre:** Knaresborough Driving Test Centre (`HG5 8QB`)

---

## Project Directory Structure

```text
E:\NOVUS DRIVING SCHOOL\
├── frontend/          React 19 + TypeScript + Vite + Tailwind CSS v4
├── backend/           Node.js + Express REST API + Auth + Validation
├── database/          Persistent SQLite database (novus.sqlite)
├── uploads/           Optimised imagery & admin-uploaded media
├── backups/           Timestamped SQLite hot backups (VACUUM INTO)
├── documentation/     Approved 18-slide PDF mockup, business audit, SEO strategy, test report
├── seo/               Verified 20 km Haversine inventory CSV/JSON & keyword matrix CSV
├── scripts/           Dev launcher, DB backup/restore, Haversine audit, PDF builder
└── tests/             Automated API, DB persistence, SEO, and responsive verification suite
```

---

## Quick Start (Local Development)

### 1. Environment Configuration
Copy `.env.example` to `.env` and update secrets before production deployment:
```powershell
Copy-Item .env.example .env
```

### 2. Install Dependencies
```powershell
npm run install:all
```

### 3. Initialise / Migrate & Seed SQLite Database
Migrations and seeding are strictly **idempotent** — running them preserves existing persistent data:
```powershell
npm run db:migrate
npm run db:seed
```

### 4. Start Development Servers (Frontend + Backend)
```powershell
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
- **Admin CMS:** `http://localhost:5173/admin/login`
  - Default local dev admin email: `admin@novusdrivingschool.co.uk`
  - Default local dev admin password: see `.env` (`ADMIN_PASSWORD` — change immediately in production!)

---

## Production Build & Single-Server Start

Build the React production bundle (served automatically by the Express backend alongside `/api`, `/uploads`, `/sitemap.xml`, and `/robots.txt`):
```powershell
npm run build
npm start
```
Then visit `http://localhost:5000`.

---

## Database Backup & Recovery

Create a hot consistent SQLite backup anytime via CLI (or one-click inside `/admin` -> **SQLite Backups & Status**):
```powershell
npm run db:backup
```
Restore from a backup (stop server first):
```powershell
node scripts/restore-db.mjs backups/<backup-filename>.sqlite
```

---

## Running Automated QA & Verification Tests

```powershell
npm test
```
Verifies API endpoints, input validation, honeypot spam protection, SQLite persistence across reloads, admin auth protection, dynamic XML sitemap/robots, SEO metadata uniqueness across published pages, and multi-viewport responsive layout checks (360px, 390px, 430px, 768px, 1366px, 1920px).
