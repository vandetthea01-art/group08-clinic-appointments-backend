
const db = require("../config/db");
const {
  HttpError,
  str,
  email,
  bad,
  plusDays,
  isDate,
  findUser,
} = require("./common");
const { slotsFor } = require("./slotController");

const APPOINTMENT_SELECT = `
  SELECT a.id, COALESCE(u.email, a.email) AS "userEmail", a.patient_name AS "patientName", a.phone, a.email, a.clinic,
         a.doctor_id AS "doctorId", d.name AS "doctorName", d.specialty, a.service,
         a.appt_date AS "date", to_char(a.appt_time, 'HH24:MI') AS "time",
         a.reason, a.notes, a.status,
         (extract(epoch FROM a.created_at) * 1000)::bigint AS "createdAt"
  FROM appointments a
  LEFT JOIN users u ON u.id = a.user_id
  JOIN doctors d ON d.id = a.doctor_id`;

const one = async (id) =>
  (await db.query(`${APPOINTMENT_SELECT} WHERE a.id = $1`, [id])).rows[0];
const clashError = (e) => {
  if (e.code !== "23505") throw e;
  bad(
    e.constraint === "one_upcoming_per_patient_time"
      ? "You already have another appointment at this time."
      : "Sorry, this slot was just taken. Please pick another time.",
    409,
  );
};
async function checkSlot(userId, doctorId, date, time, excludeId = "") {
  if (!isDate(date) || !time) bad("Please choose a date and time.");
  if (date > plusDays(13)) bad("You can book up to 14 days ahead.");
  const slot = (await slotsFor(doctorId, date, excludeId)).slots.find(
    (s) => s.time === time,
  );
  if (!slot) bad("The doctor does not work at that time.");
  if (slot.status === "booked")
    bad("Sorry, this slot was just taken. Please pick another time.", 409);
  if (slot.status === "past") bad("That time has already passed.");
  const { rows } = await db.query(
    "SELECT 1 FROM appointments WHERE user_id=$1 AND appt_date=$2 AND appt_time=$3 AND status='Upcoming' AND id <> $4",
    [userId, date, time, excludeId],
  );
  if (rows[0]) bad("You already have another appointment at this time.", 409);
}
async function changeable(req) {
  const { rows } = await db.query(
    "SELECT * FROM appointments WHERE id=$1 AND user_id=$2",
    [req.params.id, req.user.id],
  );
  const a = rows[0];
  if (!a) bad("Appointment not found.", 404);
  if (
    a.status !== "Upcoming" ||
    new Date(`${a.appt_date}T${a.appt_time}`) - Date.now() < 24 * 3600000
  )
    bad(
      "Appointments can only be changed at least 1 day (24 hours) before the visit.",
    );
  return a;
}
exports.listMine = async (req, res) => {
  const { rows } = await db.query(
    `${APPOINTMENT_SELECT} WHERE a.user_id = $1`,
    [req.user.id],
  );
  const key = (a) => a.date + a.time;
  res.json([
    ...rows
      .filter((a) => a.status === "Upcoming")
      .sort((a, b) => key(a).localeCompare(key(b))),
    ...rows
      .filter((a) => a.status !== "Upcoming")
      .sort((a, b) => key(b).localeCompare(key(a))),
  ]);
};
exports.create = async (req, res) => {
  const b = req.body || {};
  let patient = req.user;
  if (req.user.role === "admin") {
    patient = await findUser(b.email);
    if (!patient || patient.role !== "patient")
      bad("No patient account uses this email. Add the patient first.");
  }
  const d = (
    await db.query("SELECT * FROM doctors WHERE id=$1 AND active", [
      str(b.doctorId),
    ])
  ).rows[0];
  if (!d) bad("Please choose a doctor.");
  await checkSlot(patient.id, d.id, str(b.date), str(b.time));
  if (!str(b.reason)) bad("Please write the reason for your visit.");
  const clinic =
    str(b.clinic) ||
    (await db.query("SELECT name FROM clinics ORDER BY id LIMIT 1")).rows[0]
      ?.name;
  try {
    const { rows } = await db.query(
      `INSERT INTO appointments (id,user_id,doctor_id,patient_name,phone,email,clinic,service,appt_date,appt_time,reason,notes)
       VALUES ('CE-' || nextval('appointment_seq'),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
      [
        patient.id,
        d.id,
        str(b.patientName) || patient.name,
        str(b.phone),
        email(b.email) || patient.email,
        clinic,
        str(b.service) || d.service,
        b.date,
        b.time,
        str(b.reason),
        str(b.notes),
      ],
    );
    res.json(await one(rows[0].id));
  } catch (e) {
    clashError(e);
  }
};

exports.cancel = async (req, res) => {
  const a = await changeable(req);
  await db.query("UPDATE appointments SET status='Cancelled' WHERE id=$1", [
    a.id,
  ]);
  res.json(await one(a.id));
};
exports.reschedule = async (req, res) => {
  const a = await changeable(req),
    date = str(req.body?.date),
    time = str(req.body?.time);
  await checkSlot(req.user.id, a.doctor_id, date, time, a.id);
  try {
    await db.query(
      "UPDATE appointments SET appt_date=$1, appt_time=$2 WHERE id=$3",
      [date, time, a.id],
    );
  } catch (e) {
    clashError(e);
  }
  res.json(await one(a.id));
};

exports.APPOINTMENT_SELECT = APPOINTMENT_SELECT;
exports.one = one;
exports.clashError = clashError;
