
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS schedules    CASCADE;
DROP TABLE IF EXISTS users        CASCADE;
DROP TABLE IF EXISTS doctors      CASCADE;
DROP TABLE IF EXISTS services     CASCADE;
DROP TABLE IF EXISTS clinics      CASCADE;
DROP SEQUENCE IF EXISTS appointment_seq;

CREATE TABLE doctors (
  id                 TEXT PRIMARY KEY,                  
  name               TEXT NOT NULL,
  active             BOOLEAN NOT NULL DEFAULT true,
  specialty          TEXT NOT NULL,
  service            TEXT,
  bio                TEXT,
  photo              TEXT NOT NULL DEFAULT '',          
  years              INT  NOT NULL DEFAULT 0 CHECK (years BETWEEN 0 AND 60),
  experience_summary TEXT,
  skills             TEXT[] NOT NULL DEFAULT '{}',
  education          TEXT[] NOT NULL DEFAULT '{}',
  certifications     TEXT[] NOT NULL DEFAULT '{}',
  highlights         TEXT[] NOT NULL DEFAULT '{}',
  room               TEXT,
  languages          TEXT,
  qualification      TEXT,
  fee                NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (fee >= 0 AND fee <= 10000),
  rating             TEXT NOT NULL DEFAULT 'New',
  review_count       INT  NOT NULL DEFAULT 0
);

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE CHECK (email = lower(email)),
  phone         TEXT,
  gender        TEXT,
  dob           DATE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('patient', 'doctor', 'admin')),
  doctor_id     TEXT REFERENCES doctors(id) ON DELETE SET NULL,   
  department    TEXT,                                             
  avatar        TEXT,                                             
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE services (
  id          SERIAL PRIMARY KEY,
  icon        TEXT NOT NULL,
  name        TEXT NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE clinics (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE schedules (
  doctor_id    TEXT PRIMARY KEY REFERENCES doctors(id) ON DELETE CASCADE,
  days         TEXT[] NOT NULL,                  
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,
  duration_min INT  NOT NULL DEFAULT 30 CHECK (duration_min > 0),
  break_start  TIME,
  break_end    TIME,
  CHECK (start_time < end_time)
);

CREATE UNIQUE INDEX one_active_doctor_name ON doctors (lower(name)) WHERE active;

CREATE SEQUENCE appointment_seq START 10001;

CREATE TABLE appointments (
  id           TEXT PRIMARY KEY,
  user_id      INT  REFERENCES users(id) ON DELETE SET NULL,
  doctor_id    TEXT NOT NULL REFERENCES doctors(id),
  patient_name TEXT NOT NULL,
  phone        TEXT,
  email        TEXT,
  clinic       TEXT,
  service      TEXT,
  appt_date    DATE NOT NULL,
  appt_time    TIME NOT NULL,
  reason       TEXT NOT NULL,
  notes        TEXT NOT NULL DEFAULT '',
  status       TEXT NOT NULL DEFAULT 'Upcoming' CHECK (status IN ('Upcoming', 'Completed', 'Cancelled')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX one_upcoming_per_slot
  ON appointments (doctor_id, appt_date, appt_time) WHERE status = 'Upcoming';


CREATE UNIQUE INDEX one_upcoming_per_patient_time
  ON appointments (user_id, appt_date, appt_time) WHERE status = 'Upcoming';

CREATE INDEX appointments_user_idx   ON appointments (user_id);
CREATE INDEX appointments_doctor_idx ON appointments (doctor_id, appt_date);
