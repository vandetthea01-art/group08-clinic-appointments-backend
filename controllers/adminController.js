
const bcrypt = require("bcrypt");
const { db, str, email, bad, plusDays, PHONE, EMAIL, dob, findUser } = require("./common");
const { APPOINTMENT_SELECT, one, clashError } = require("./appointmentController");
const { DOCTOR_SELECT } = require("./doctorController");
const { toUser } = require("./authController");


const q = async (sql, p) => (await db.query(sql, p)).rows;
const doctorById = async (id) => (await q(`${DOCTOR_SELECT} WHERE id=$1 AND active`, [id]))[0];
const needUser = async (mail) => (await findUser(mail)) || bad("User not found.", 404);
const adminCount = async () => (await q("SELECT count(*) AS n FROM users WHERE role='admin'"))[0].n;
const upcomingCount = async (col, id) => (await q(`SELECT count(*) AS n FROM appointments WHERE ${col}=$1 AND status='Upcoming'`, [id]))[0].n;

async function newAccount(b, role) {
  const name = str(b.name), mail = email(b.email), phone = str(b.phone), pass = String(b.password || "");
  if (!name) bad("Name is required.");
  if (!EMAIL.test(mail)) bad("Enter a valid email address.");
  if (await findUser(mail)) bad("This email is already registered.", 409);
  if (pass.length < 6) bad("Password must be at least 6 characters.");
  if (!ROLES.includes(role)) bad("Choose a valid role.");
  if (phone && !PHONE.test(phone)) bad("Phone number must be 8–16 digits (you can use + and spaces).");
  if (role === "doctor" && !(await doctorById(str(b.doctorId)))) bad("Link this account to a doctor profile.");
  return [name, mail, phone, str(b.gender), dob(b.dob), await bcrypt.hash(pass, 10), role, role === "doctor" ? b.doctorId : null];
}
const insertUser = async (values) => toUser((await q(
  "INSERT INTO users (name,email,phone,gender,dob,password_hash,role,doctor_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *", values))[0]);

async function doctorFields(b, cur) {
  const name = str(b.name), specialty = str(b.specialty), fee = Number(b.fee), years = Number(b.years);
  if (!name) bad("Doctor name is required.");
  if (!specialty) bad("Specialty is required.");
  if (!(fee >= 0 && fee <= 10000)) bad("Enter a consultation fee between 0 and 10,000.");
  if (!(Number.isInteger(years) && years >= 0 && years <= 60)) bad("Years of experience must be between 0 and 60.");
  if ((await q("SELECT 1 FROM doctors WHERE active AND lower(name)=lower($1) AND id<>$2", [name, cur?.id || ""]))[0]) bad("A doctor with this name already exists.", 409);
  const skills = b.skills === undefined ? cur?.skills || [] : (Array.isArray(b.skills) ? b.skills : String(b.skills).split(/[\n,]/)).map(str).filter(Boolean);
  return [name, specialty, str(b.service) || specialty, str(b.bio) || `${specialty} consultations at ClinicEase.`,
    str(b.qualification) || specialty, years, fee, str(b.languages) || "Khmer, English", str(b.room) || "Room to be assigned",
    skills, b.photo === undefined ? cur?.photo || "" : str(b.photo), cur?.experienceSummary || `${years} years in ${specialty.toLowerCase()}.`];
}
const COLS = "name,specialty,service,bio,qualification,years,fee,languages,room,skills,photo,experience_summary";

exports.stats = async (_req, res) => res.json((await q(
  `SELECT (SELECT count(*) FROM users WHERE role='patient') AS patients, (SELECT count(*) FROM doctors WHERE active) AS doctors,
   count(*) AS appointments, count(*) FILTER (WHERE status='Upcoming') AS upcoming,
   count(*) FILTER (WHERE status='Upcoming' AND appt_date=$1) AS today FROM appointments`, [plusDays(0)]))[0]);


exports.chart = async (_req, res) => {
  const docs = await q("SELECT id, name FROM doctors WHERE active ORDER BY length(id), id");
  const all = await q("SELECT doctor_id, status, appt_date FROM appointments");
  const count = (f) => all.filter(f).length;
  res.json({
    byDoctor: docs.map((d) => ({ name: d.name.replace("Dr. ", ""), ...Object.fromEntries(["Upcoming","Completed","Cancelled"].map((s) => [s, count((a) => a.doctor_id === d.id && a.status === s)])) })),
    week: Array.from({ length: 7 }, (_, i) => { const date = plusDays(i); return { date, count: count((a) => a.status === "Upcoming" && a.appt_date === date) }; })
  });
};


exports.listAppointments = async (_req, res) => res.json(await q(`${APPOINTMENT_SELECT} ORDER BY a.appt_date DESC, a.appt_time DESC`));


exports.setAppointmentStatus = async (req, res) => {
  const { status } = req.body || {};
  if (!["Upcoming","Completed","Cancelled"].includes(status)) bad("Unknown status.");
  try { if (!(await q("UPDATE appointments SET status=$1 WHERE id=$2 RETURNING id", [status, req.params.id]))[0]) bad("Appointment not found.", 404); }
  catch (e) { clashError(e); }
  res.json(await one(req.params.id));
};


exports.addDoctor = async (req, res) => {
  const b = req.body || {};
  const values = await doctorFields(b);
  const id = "d" + (await q("SELECT COALESCE(max(substring(id from 2)::int),0)+1 AS n FROM doctors"))[0].n;
  let account = null;
  if (str(b.loginEmail) || b.loginPassword) {   
    account = await newAccount({ name: values[0], email: b.loginEmail, password: b.loginPassword }, "patient");
    account[6] = "doctor"; account[7] = id;
  }
  await db.query(`INSERT INTO doctors (id,${COLS}) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`, [id, ...values]);
  await db.query("INSERT INTO schedules VALUES ($1,ARRAY['Mon','Tue','Wed','Thu','Fri'],'08:30','16:30',30,'12:00','13:00')", [id]);
  if (account) await insertUser(account);
  res.json(await doctorById(id));
};


exports.updateDoctor = async (req, res) => {
  const cur = await doctorById(req.params.id);
  if (!cur) bad("Doctor not found.", 404);
  const values = await doctorFields(req.body || {}, cur);
  await db.query(`UPDATE doctors SET (${COLS}) = ($2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) WHERE id=$1`, [cur.id, ...values]);
  await db.query("UPDATE users SET name=$1 WHERE doctor_id=$2", [values[0], cur.id]);
  res.json(await doctorById(cur.id));
};


exports.deleteDoctor = async (req, res) => {
  const id = req.params.id;
  if (!(await doctorById(id))) bad("Doctor not found.", 404);
  const n = await upcomingCount("doctor_id", id);
  if (n) bad(`This doctor has ${n} upcoming appointment${n === 1 ? "" : "s"}. Cancel or complete them first.`);
  await db.query("DELETE FROM users WHERE role='doctor' AND doctor_id=$1", [id]);
  await db.query("DELETE FROM schedules WHERE doctor_id=$1", [id]);
  await db.query("UPDATE doctors SET active=false WHERE id=$1", [id]);
  res.json({ deleted: id });
};


exports.listPatients = async (_req, res) => res.json((await q("SELECT * FROM users WHERE role='patient' ORDER BY id")).map(toUser));


exports.createPatient = async (req, res) => res.json(await insertUser(await newAccount(req.body || {}, "patient")));


exports.updatePatient = async (req, res) => {
  const b = req.body || {}, name = str(b.name), phone = str(b.phone);
  if (!name) bad("Patient name is required.");
  if (phone && !PHONE.test(phone)) bad("Phone number must be 8–16 digits (you can use + and spaces).");
  const rows = await q("UPDATE users SET name=$1, phone=$2, gender=COALESCE(NULLIF($3,''),gender), dob=COALESCE($4,dob) WHERE email=$5 AND role='patient' RETURNING *",
    [name, phone, str(b.gender), dob(b.dob), email(req.params.email)]);
  if (!rows[0]) bad("Patient not found.", 404);
  res.json(toUser(rows[0]));
};


exports.listUsers = async (_req, res) => res.json((await q("SELECT * FROM users ORDER BY id")).map(toUser));


exports.createUser = async (req, res) => res.json(await insertUser(await newAccount(req.body || {}, req.body?.role || "patient")));


exports.setUserRole = async (req, res) => {
  const { role, doctorId } = req.body || {};
  const u = await needUser(req.params.email);
  if (!ROLES.includes(role)) bad("Choose a valid role.");
  if (u.email === req.user.email && role !== "admin") bad("You cannot remove your own admin access.");
  if (u.role === "admin" && role !== "admin" && (await adminCount()) < 2) bad("The clinic needs at least one admin.");
  if (role === "doctor" && !(await doctorById(str(doctorId)))) bad("Link this account to a doctor profile.");
  res.json(toUser((await q("UPDATE users SET role=$1, doctor_id=$2 WHERE id=$3 RETURNING *", [role, role === "doctor" ? doctorId : null, u.id]))[0]));
};


exports.resetPassword = async (req, res) => {
  const pass = String(req.body?.password || "");
  if (pass.length < 6) bad("Password must be at least 6 characters.");
  const u = await needUser(req.params.email);
  await db.query("UPDATE users SET password_hash=$1 WHERE id=$2", [await bcrypt.hash(pass, 10), u.id]);
  res.json({ ok: true });
};


exports.deleteUser = async (req, res) => {
  const u = await needUser(req.params.email);
  if (u.email === req.user.email) bad("You cannot delete your own account.");
  if (u.role === "admin" && (await adminCount()) < 2) bad("The clinic needs at least one admin.");
  const n = await upcomingCount("user_id", u.id);
  if (n) bad(`This person has ${n} upcoming appointment${n === 1 ? "" : "s"}. Cancel them first.`);
  await db.query("DELETE FROM users WHERE id=$1", [u.id]);
  res.json({ deleted: u.email });
};


exports._helpers = { APPOINTMENT_SELECT, DOCTOR_SELECT, toUser };
