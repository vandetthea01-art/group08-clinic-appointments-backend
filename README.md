# ClinicEase Backend

**Easy Booking, Better Healthcare.**

This is the backend of ClinicEase, our clinic appointment booking system.
Patients can book a doctor online, and clinic staff can manage appointments.

**WEP & SNAC Generation 2027, Web A, Group 08**
**Instructor:** HUT Sreypov

## Our Team

| Name | Role | Work |
| --- | --- | --- |
| Vandet Thea | Team Lead & DevOps Support | Leads the team, plans the API, helps with GitHub and deployment |
| Sreypin Taing | Back-end & Database | Makes the database and the API |
| Sreynich San | Front-end UI | Makes the website pages and connects them to the API |

## What We Use

- Node.js and Express.js for the server
- PostgreSQL for the database
- JWT for login
- bcrypt to protect passwords
- Postman to test the API

## What It Can Do

- **Patient:** register, log in, see free times, book, change or cancel an appointment
- **Doctor:** see their appointments, change the status and add notes
- **Admin:** manage doctors, patients, users, schedules and appointments

Two people cannot book the same doctor at the same time.
Patients must change or cancel at least 1 day (24 hours) before the visit.

## How to Run

You need Node.js and PostgreSQL on your computer.

1. Install the packages:
```bash
npm install
```

2. Create the database:
```bash
psql -U postgres -c "CREATE DATABASE clinicease;"
```

3. Copy `.env.example` and name the copy `.env`. Then write your PostgreSQL password and a secret key in it.
```bash
copy .env.example .env
```
On Mac or Linux, use `cp` instead of `copy`.

4. Add the tables and sample data. Change `yourpassword` to your password.
```bash
psql "postgresql://postgres:yourpassword@localhost:5432/clinicease" -f database/schema.sql
psql "postgresql://postgres:yourpassword@localhost:5432/clinicease" -f database/seed.sql
```
Note: `schema.sql` deletes the old data.

5. Start the server:
```bash
npm run dev
```

6. Open http://localhost:3000/api/health. If you see `"status":"ok"`, the server is running.

## Test Accounts

| Role | Email | Password |
| --- | --- | --- |
| Patient | patient@clinicease.com | 1234 |
| Doctor | sarah@clinicease.com | sarah |
| Admin | admin@clinicease.com | admin |

These are for testing only.

## Connect the Website

The website is in our `group08-clinic-appointments-frontend` repository.
Start this backend first. Then open the website with Live Server.
Check that `enabled` is `true` in `js/config.js`.

## More Information

- All API routes: [docs/API.md](docs/API.md)
- Postman tests: `postman/clinicease.postman_collection.json`

**Important:** Do not upload the `.env` file to GitHub.
