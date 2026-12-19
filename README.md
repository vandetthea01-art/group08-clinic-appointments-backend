
# ClinicEase — Backend API

**Clinic Appointment Booking System | WEP & SNAC Generation 2027 | Web A – Group 08**

> Easy Booking, Better Healthcare.

## 1. Project Information

| Item | Details |
|---|---|
| Project Name | ClinicEase |
| Repository | group08-clinic-appointments-backend |
| Class / Group | Web A – Group 08 |
| Instructor | HUT Sreypov |
| Project Type | Backend REST API |
| Database | PostgreSQL |
| Status | Development in Progress |

## 2. Project Overview

ClinicEase is a Clinic Appointment Booking System that helps patients book doctor appointments online.

The backend manages application data, user authentication, doctor information, appointment schedules, and booking operations.

It provides REST APIs that allow the frontend to communicate with the PostgreSQL database.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime for backend development |
| Express.js | Build REST API and server |
| PostgreSQL | Store and manage application data |
| SQL | Create and manage database tables |
| Postman | Test API endpoints |
| GitHub | Version control and team collaboration |
| AWS | Backend deployment |

## 4. Main Backend Modules

### 4.1 Authentication (auth)
- User registration
- User login and logout
- Password hashing
- User role management
- Authentication and authorization

### 4.2 Doctors (doctors)
- Get all doctors
- Get doctor details
- Create doctor information
- Update doctor information
- Delete doctor information

### 4.3 Availability Slots (slots)
- View available time slots
- Create doctor schedules
- Update available hours
- Check booked and available slots

### 4.4 Appointments (appointments)
- Create a new appointment
- View appointment information
- Update appointment details
- Cancel appointments
- Check appointment status
- Prevent overlapping bookings

## 5. REST API Methods

| HTTP Method | Purpose |
|---|---|
| GET | Retrieve data |
| POST | Create new data |
| PUT | Update existing data |
| DELETE | Delete data |

## 6. Database Structure

Database: PostgreSQL

Planned database tables:

| Table | Description |
|---|---|
| users | Store user accounts and roles |
| patients | Store patient information |
| doctors | Store doctor information |
| slots | Store doctor availability |
| appointments | Store appointment bookings |

Database files:

- `schema.sql` – Create database tables and relationships.
- `seed.sql` – Insert sample data for testing.

## 7. Planned Folder Structure

```text
group08-clinic-appointments-backend/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   ├── doctorController.js
│   ├── slotController.js
│   └── appointmentController.js
│
├── routes/
│   ├── authRoutes.js
│   ├── doctorRoutes.js
│   ├── slotRoutes.js
│   └── appointmentRoutes.js
│
├── middleware/
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## 8. Team Members & Roles

| Member | Position | Responsibilities |
|---|---|---|
| Vandet Thea | Team Lead & DevOps Support | Team coordination, API planning, GitHub and deployment support |
| Sreypin Taing | Back-end & PostgreSQL/API | Database design, SQL, Node.js, Express API |
| Sreynich San | Front-end UI | User interface and frontend integration |

## 9. Development Workflow

1. Create and configure the backend project.
2. Design the PostgreSQL database.
3. Create `schema.sql` and `seed.sql`.
4. Connect Node.js with PostgreSQL.
5. Develop REST API endpoints.
6. Test API using Postman.
7. Connect the frontend with the backend.
8. Fix bugs and improve the system.
9. Deploy the backend to AWS.

## 10. Environment Variables

Create a `.env` file for local development.

Example:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
```

**Important:** Never upload your real `.env` file, database password, or secret keys to GitHub. Only upload `.env.example`.

## 11. Testing

We will use Postman to test:

- Authentication APIs
- Doctor APIs
- Availability Slot APIs
- Appointment APIs
- CRUD operations
- Appointment conflict prevention

## 12. Deployment

The backend will be deployed on an AWS server.

Deployment plan:
- Configure the AWS server.
- Install Node.js and required packages.
- Connect the PostgreSQL database.
- Configure environment variables.
- Set up the backend domain or subdomain.
- Test the deployed API.

## 13. Project Status

**Current Phase:** Backend setup and API planning.

Planned next steps:
- Initialize Node.js and Express.
- Create PostgreSQL database.
- Build database schema.
- Develop and test REST APIs.

---

**ClinicEase – Easy Booking, Better Healthcare.**
