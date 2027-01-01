# ClinicEase Backend

**Easy Booking, Better Healthcare.**

The API and database of ClinicEase, our clinic appointment booking system. Patients book a doctor online, and clinic staff manage the appointments.

WEP & SNAC Generation 2027, Web A, Group 08 · Instructor: HUT Sreypov

- **Live website:** https://clinicease.store
- **API health check:** https://api.clinicease.store/api/health
- **Frontend repository:** [group08-clinic-appointments-frontend](https://github.com/vandetthea01-art/group08-clinic-appointments-frontend)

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
- **Doctor:** see appointments, change the status, add notes, see own ratings and comments
- **Admin:** manage doctors, patients, users, schedules and appointments

Rules: a doctor cannot be booked twice at the same time. Patients must change or cancel at least 24 hours before the visit.

## Tech Stack

Node.js, Express.js, PostgreSQL, JWT (login), bcrypt (passwords), Postman (API tests).

## Deployment (AWS EC2)

| Server | Runs |
| --- | --- |
| `clinic-web` | Nginx: serves the website over HTTPS and forwards `api.clinicease.store` to the API |
| `clinic-api` | Node.js + Express, 3 instances with PM2 cluster mode |
| `clinic-db` | PostgreSQL, reached by the API over the private network |

- **Domain:** `clinicease.store`
- **Subdomain:** `api.clinicease.store`
- **HTTPS:** free certificates from Let's Encrypt (Certbot)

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

These are sample accounts from `seed.sql`, for **local testing only**. The live website may use different passwords.

| Role | Email | Password |
| --- | --- | --- |
| Patient | `patient@clinicease.com` | `1234` |
| Doctor | `sarah@clinicease.com` | `sarah` |

Admin credentials are not listed here. Please contact the team.

## Main API Routes

| Method | URL | Purpose | Login needed |
| --- | --- | --- | --- |
| GET | `/api/health` | Check that the API is running | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/doctors` | List doctors | No |
| GET | `/api/appointments/mine` | My appointments | Yes |
| POST | `/api/appointments` | Book | Yes |
| PUT | `/api/appointments/:id/cancel` | Cancel | Patient |
| GET | `/api/ratings/summary` | Average stars per doctor | No |
| GET | `/api/ratings/pending` | Visits not rated yet | Patient |
| POST | `/api/ratings` | Rate a completed visit | Patient |
| GET | `/api/ratings/mine` | Ratings of the logged-in doctor | Doctor |

All routes: [docs/API.md](docs/API.md)

## Test with Postman

1. Import `postman/clinicease.postman_collection.json`.
2. Set the `baseUrl` variable to `http://localhost:3000` (local) or `https://api.clinicease.store` (live).
3. Send **Login** first.
4. For protected routes, use **Authorization → Bearer Token**.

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

The website is in `group08-clinic-appointments-frontend`. Its `js/config.js` points to the live API by default.

To test with a local backend:

1. Start this backend.
2. In the frontend, change `js/config.js` (do not commit this change):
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
