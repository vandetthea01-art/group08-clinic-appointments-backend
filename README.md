# ClinicEase — Backend (Group 08)

Node.js + Express + PostgreSQL API for the ClinicEase clinic appointment booking system.
The finished frontend is in the **group08-clinic-appointments-frontend** repository. It already calls every route in
[`docs/API.md`](docs/API.md), so when your routes answer in that format the two connect without changing the frontend.

## 1. First run (about 10 minutes)

1. Install **Node.js** (LTS) and **PostgreSQL**. Create an empty database:
   ```bash
   psql -U postgres -c "CREATE DATABASE clinicease;"
   ```
2. Install the packages and make your settings file:
   ```bash
   npm install
   copy .env.example .env        # Windows   (Mac/Linux: cp .env.example .env)
   ```
   Open `.env` and set `DATABASE_URL` (your PostgreSQL password) and `JWT_SECRET` (any long random text). Never commit `.env`.
3. Create the tables and the demo data:
   ```bash
   psql "postgresql://postgres:yourpassword@localhost:5432/clinicease" -f database/schema.sql
   psql "postgresql://postgres:yourpassword@localhost:5432/clinicease" -f database/seed.sql
   ```
4. Start the server (restarts when you save a file):
   ```bash
   npm run dev
   ```
5. Open <http://localhost:3000/api/health> — you should see `{"status":"ok", ...}`.

## 2. Features

- Register, login (JWT), profile; passwords hashed with bcrypt
- Doctors, services, clinics, available slots (next 14 days)
- Book, reschedule, cancel (at least 2 hours before); double booking blocked by a unique index
- Doctor portal: appointments, status, notes
- Admin: dashboard, appointments, doctors, schedules, patients, users and roles

Frontend: **group08-clinic-appointments-frontend** (`js/config.js` → `enabled: true`). Contract: [`docs/API.md`](docs/API.md).
Public routes: health, login, register, doctors, services, next-available. All others need a token.

## 3. Team (Web A – Group 08, instructor HUT Sreypov)

| Member | Role |
| --- | --- |
| Vandet Thea | Team Lead & DevOps Support |
| Sreypin Taing | Back-end & PostgreSQL/API |
| Sreynich San | Front-end UI |

## 4. Test with Postman

Import `postman/clinicease.postman_collection.json` (41 requests). Run **Health**, then one **Login** request (it saves the token for you), then the folders in order. Each request checks its status code. Set `apptDate` / `apptTime` in the collection variables before booking. Add Postman results or a screenshot to your report as API-test evidence.

## 5. Rules that must stay true

- **No double booking:** the unique index `one_upcoming_per_slot` is the real protection. Turn PostgreSQL error `23505` into HTTP **409** with *"Sorry, this slot was just taken. Please pick another time."*
- Hash passwords with bcrypt, and never return `password_hash` or `password`.
- Check the role on the server for every protected route (already wired with `requireRole`).
- Validate every request body on the server.
- Use `$1, $2` in SQL, never put user text inside the SQL string.
- Cancel and reschedule are refused less than 2 hours before the visit.
- Errors are always `{ "message": "..." }` (throw `new HttpError(status, "message")`).

## 6. Connect the frontend

1. Keep the API running on `http://localhost:3000`.
2. In the frontend repo open `js/config.js` and set `enabled: true`.
3. Open the frontend with Live Server and log in with the demo accounts:

| Role | Email | Password |
| --- | --- | --- |
| Patient | `patient@clinicease.com` | `1234` |
| Doctor | `sarah@clinicease.com` | `sarah` |
| Admin | `admin@clinicease.com` | `admin` |

If a page breaks, open Chrome **DevTools → Network**, click the red request and compare its response with `docs/API.md`.

Common mismatches: field names must be camelCase (`doctorId`), dates `"2026-12-24"`, times `"09:30"`, `fee` a number, ids strings (`"d1"`, `"CE-10001"`). `db.js` and the `AS "camelCase"` SELECTs already handle most of this.

## 7. Folder structure

`config/` database · `middleware/` auth and errors · `routes/` URLs · `controllers/` logic · `database/` schema and seed · `postman/` tests · `docs/API.md` contract · `server.js` entry point

## 8. Deployment (planned, AWS)

Set the `.env` values on the server, run `npm install --omit=dev`, start with PM2, and set the frontend `baseUrl` to the deployed HTTPS address.
