
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { str, email: norm, bad, PHONE, EMAIL, dob } = require("./common");
const { HttpError, todo } = require("../middleware/errorHandler");

function toUser(row) {
  const user = { name: row.name, email: row.email, phone: row.phone || "", gender: row.gender || "", dob: row.dob || "", role: row.role };
  if (row.doctor_id) user.doctorId = row.doctor_id;
  if (row.department) user.department = row.department;
  if (row.avatar) user.avatar = row.avatar;
  return user;
}

function signToken(user) {
  return jwt.sign(
    { email: user.email, role: user.role, doctorId: user.doctorId || null },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) throw new HttpError(400, "Enter your email and password.");
  const { rows } = await db.query("SELECT * FROM users WHERE email = $1", [String(email).trim().toLowerCase()]);
  const row = rows[0];
  if (!row || !(await bcrypt.compare(String(password), row.password_hash))) {
    throw new HttpError(401, "Email or password is incorrect.");
  }
  const user = toUser(row);
  res.json({ token: signToken(user), user });
};
exports.getMe = async (req, res) => {
  const { rows } = await db.query("SELECT * FROM users WHERE email = $1", [req.user.email]);
  if (!rows[0]) throw new HttpError(404, "Account not found.");
  res.json(toUser(rows[0]));
};
exports.register = async (req, res) => {
  const b = req.body || {};
  const name = str(b.name), mail = norm(b.email), phone = str(b.phone), pass = String(b.password || "");
  if (!name) bad("Name is required.");
  if (!EMAIL.test(mail)) bad("Enter a valid email address.");
  if (pass.length < 6) bad("Password must be at least 6 characters.");
  if (pass !== b.confirmPassword) bad("Passwords do not match.");
  if (phone && !PHONE.test(phone)) bad("Phone number must be 8–16 digits (you can use + and spaces).");
  try {
    const { rows } = await db.query(
      "INSERT INTO users (name,email,phone,gender,dob,password_hash,role) VALUES ($1,$2,$3,$4,$5,$6,'patient') RETURNING *",
      [name, mail, phone, str(b.gender), dob(b.dob), await bcrypt.hash(pass, 10)]);
    const user = toUser(rows[0]);
    res.json({ token: signToken(user), user });
  } catch (e) { if (e.code === "23505") bad("This email is already registered. Please log in.", 409); throw e; }
};

exports.updateMe = async (req, res) => {
  const b = req.body || {};
  const name = str(b.name), phone = str(b.phone);
  if (!name) bad("Name cannot be empty.");
  if (phone && !PHONE.test(phone)) bad("Please enter a valid phone number.");
  const { rows } = await db.query(
    `UPDATE users SET name=$1, phone=$2, gender=COALESCE($3,gender), dob=COALESCE($4,dob),
     department=COALESCE($5,department), avatar=COALESCE($6,avatar) WHERE email=$7 RETURNING *`,
    [name, phone, b.gender ?? null, dob(b.dob), b.department ?? null, b.avatar ?? null, req.user.email]);
  res.json(toUser(rows[0]));
};

exports.toUser = toUser;
exports.signToken = signToken;
