# ClinicEase Backend

**Easy Booking, Better Healthcare.**

The API and database of ClinicEase, our clinic appointment booking system. Patients book a doctor online, and clinic staff manage the appointments.

WEP & SNAC Generation 2027, Web A, Group 08 · Instructor: HUT Sreypov

```
Website (frontend) → API (this repository) → PostgreSQL
```

## Team

| Name | Role | Work |
| --- | --- | --- |
| Vandet Thea | Team Lead & DevOps Support | Leads the team, plans the API, helps with GitHub and deployment |
| Sreypin Taing | Back-end & Database | Makes the database and the API |
| Sreynich San | Front-end UI | Makes the web pages and connects them to the API |

## Features

- **Patient:** register, log in, see free times, book, change or cancel, rate a completed visit
- **Doctor:** see appointments, change the status, add notes
- **Admin:** manage doctors, patients, users, schedules and appointments

Rules: a doctor cannot be booked twice at the same time. Patients must change or cancel at least 24 hours before the visit.

## Tech Stack

Node.js, Express.js, PostgreSQL, JWT (login), bcrypt (passwords), Postman (API tests).

## How to Run

You need [Node.js](https://nodejs.org) and [PostgreSQL](https://www.postgresql.org).

### 1. Get the code

```bash
git clone https://github.com/vandetthea01-art/group08-clinic-appointments-backend.git
cd group08-clinic-appointments-backend
npm install
```

### 2. Create the settings file

```bash
copy .env.example .env      # Windows
cp .env.example .env        # Mac / Linux
```

Edit `.env`:

```dotenv
PORT=3000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/clinicease
JWT_SECRET=YOUR_LONG_RANDOM_TEXT
JWT_EXPIRES_IN=7d
TZ=Asia/Phnom_Penh
```

To make a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> Never upload `.env` to GitHub.

### 3. Create the database

In pgAdmin, create a database named `clinicease`. Open its Query Tool and run these files in order:

1. `database/schema.sql` (**warning:** deletes the old tables and data)
2. `database/seed.sql` (sample data, run once)
3. `database/ratings.sql`

### 4. Start the server

```bash
npm run dev     # restarts when the code changes
npm start       # normal start
```

Open http://localhost:3000/api/health. You should see `"status":"ok"`.

## Test Accounts

| Role | Email | Password |
| --- | --- | --- |
| Patient | `patient@clinicease.com` | `1234` |
| Doctor | `sarah@clinicease.com` | `sarah` |
| Admin | `admin@clinicease.com` | `admin` |

For local testing only. Change these passwords before putting the app online.

## Main API Routes

| Method | URL | Purpose | Login needed |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/doctors` | List doctors | No |
| GET | `/api/appointments/mine` | My appointments | Patient |
| POST | `/api/appointments` | Book | Yes |
| PUT | `/api/appointments/:id/cancel` | Cancel | Patient |
| GET | `/api/ratings/summary` | Average stars per doctor | No |
| GET | `/api/ratings/pending` | Visits not rated yet | Patient |
| POST | `/api/ratings` | Rate a completed visit | Patient |

All routes: [docs/API.md](docs/API.md)

## Test with Postman

1. Import `postman/clinicease.postman_collection.json`.
2. Send **Login** first.
3. For protected routes, use **Authorization → Bearer Token**.

Example booking body (use a free date within the next 14 days):

```json
{
  "doctorId": "d1",
  "patientName": "Patient Demo",
  "phone": "+855 12 345 678",
  "email": "patient@clinicease.com",
  "clinic": "ClinicEase — Toul Kork",
  "service": "General Checkup",
  "date": "2027-01-11",
  "time": "10:00",
  "reason": "Test from Postman"
}
```

## Connect the Website

The website is in `group08-clinic-appointments-frontend`.

1. Start this backend.
2. In the frontend, check `js/config.js`:
   ```js
   window.CE_CONFIG = {
     enabled: true,
     baseUrl: "http://localhost:3000"
   };
   ```
3. Open `index.html` with **Live Server** and log in.

## Git Workflow

```bash
git checkout develop
git pull
git checkout -b my-branch
git add .
git status                  # .env must not be listed
git commit -m "Describe the change"
git push -u origin my-branch
```

Open a pull request into `develop`. To release, open a pull request from `develop` into `main`.

## Common Problems

| Problem | Solution |
| --- | --- |
| `Cannot find module` | Check that the file name matches the name in `require()` |
| `relation "ratings" does not exist` | Run `database/ratings.sql` |
| `EADDRINUSE :::3000` | The server is already running. Stop it with `Ctrl + C` |
| `'nodemon' is not recognized` | Run `npm install` |
