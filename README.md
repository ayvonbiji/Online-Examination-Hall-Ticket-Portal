# Online Examination Hall Ticket Portal

A full-stack, production-ready portal for candidate hall ticket generation, modeled on
government/university examination websites. Candidates enter only their Registration Number,
Date of Birth and a CAPTCHA — everything else (name, roll number, exam details, photo,
signature, QR code, barcode) is fetched automatically from the database.

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite, React Router, Axios, jsPDF + html2canvas for PDF export
- **Backend:** Node.js + Express + TypeScript
- **Database:** SQLite via Node's built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html) module
  (requires **Node.js >= 22.5.0** — no native compiler/toolchain needed, since the driver ships inside
  Node itself instead of being built by `npm install`)
- **Auth:** JWT-based admin authentication (bcrypt password hashing)
- **QR / Barcode:** `qrcode` and `bwip-js` (pure JS, no native rendering dependencies)

> **Note:** `node:sqlite` is still an experimental Node API, so you'll see an
> `ExperimentalWarning: SQLite is an experimental feature` line in the console on startup — this is
> expected and harmless, not an error.

## Project Structure

```
server/            Express API + SQLite database
  src/
    db/            Schema + seed script
    routes/        auth, candidates, exams, centres, contact, instructions, admin
    middleware/     JWT auth guard
    utils/          QR/barcode generation, uploads, hall ticket helpers
client/            React + TypeScript SPA
  src/
    pages/          Public pages (Home, Registration, Hall Ticket, Instructions, Contact, Admin Login)
    pages/admin/     Admin dashboard (Candidates, Exams, Hall Tickets, Messages, Settings)
    components/      Navbar, Footer, Captcha, Modal, layouts
```

## Getting Started

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # adjust JWT_SECRET for production
npm run seed               # creates SQLite DB + demo admin/candidates
npm run dev                 # starts API on http://localhost:4000
```

Default admin login: **admin / Admin@123**
Demo candidate lookup: Registration No. `REG2026001`, DOB `2001-05-14`

### 2. Frontend

```bash
cd client
npm install
npm run dev                 # starts Vite dev server on http://localhost:5173 (proxies /api to :4000)
```

Visit `http://localhost:5173`.

### 3. Production Build

```bash
cd server && npm run build     # compiles TypeScript to dist/
cd client && npm run build     # builds static assets to dist/
cd server && npm start          # serves the API and the built client from one process
```

## Database Schema

- `admins` — administrator accounts
- `candidates` — candidate records (registration number, roll number, name, DOB, photo/signature, links to exam + centre)
- `exams` — examination name, date, time, reporting time, type, status
- `exam_centres` — centre name/address
- `hall_tickets` — generated ticket number, QR code data URL, barcode data URL
- `contact_messages` — messages submitted via the Contact Us page
- `instructions` — examination instructions shown on the public Instructions page

## Windows Setup Notes

Because the database driver is now Node's built-in `node:sqlite` module, `npm install` in `server/`
no longer compiles any native code — there's nothing for `node-gyp`/MSBuild/Visual Studio Build
Tools/Python to do, so the previous `better-sqlite3` build failures on Windows (MSBuild exiting
with code 1, missing native toolchain, Node ABI mismatches, etc.) no longer apply. Just make sure
you're on **Node.js 22.5.0 or newer** (check with `node -v`) and run the commands below normally
from PowerShell, cmd, or a VS Code terminal.

## Key Flows

- **Candidate lookup:** `POST /api/candidates/lookup` with `registrationNumber` + `dob` returns the
  full hall ticket payload (candidate, exam, centre, ticket), auto-generating the QR/barcode on
  first lookup.
- **Admin dashboard:** manage candidates, exams, exam centres, hall tickets, contact messages and
  instructions behind JWT-protected routes.
- **Hall Ticket page:** print-friendly layout with "Download PDF" (client-side `html2canvas` + `jsPDF`)
  and "Print Hall Ticket" (browser print with dedicated print stylesheet).
