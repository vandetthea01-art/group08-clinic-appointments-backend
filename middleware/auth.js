
const jwt = require("jsonwebtoken");
const { HttpError } = require("./errorHandler");

const db = require("../config/db");

module.exports = async function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next(new HttpError(401, "Please log in to continue."));
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return next(new HttpError(401, "Your session has expired. Please log in again."));
  }
  try {  
    const { rows } = await db.query('SELECT id, name, email, role, doctor_id AS "doctorId" FROM users WHERE email=$1', [req.user.email]);
    if (!rows[0]) return next(new HttpError(401, "Your session has expired. Please log in again."));
    req.user = rows[0];
    return next();
  } catch (err) { return next(err); }
};
