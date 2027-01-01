
const router = require("express").Router();
const db = require("../config/db");
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const patient = [auth, requireRole("patient")];


router.get("/summary", wrap(async (_req, res) => {
  const { rows } = await db.query(
    `SELECT d.name, ROUND(AVG(r.stars), 1)::text AS average, COUNT(*)::int AS count
     FROM ratings r JOIN appointments a ON a.id = r.appointment_id
     JOIN doctors d ON d.id = a.doctor_id GROUP BY d.id, d.name`);
  res.json(rows);
}));


router.get("/pending", patient, wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT a.id, d.name AS doctor FROM appointments a JOIN doctors d ON d.id = a.doctor_id
     LEFT JOIN ratings r ON r.appointment_id = a.id
     WHERE a.user_id = $1 AND a.status = 'Completed' AND r.appointment_id IS NULL
     ORDER BY a.appt_date DESC`, [req.user.id]);
  res.json(rows);
}));


router.post("/", patient, wrap(async (req, res) => {
  const { appointmentId, stars, comment } = req.body || {};
  const n = Number(stars);
  if (!Number.isInteger(n) || n < 1 || n > 5) return res.status(400).json({ message: "Choose 1 to 5 stars." });
  const found = await db.query("SELECT 1 FROM appointments WHERE id = $1 AND user_id = $2 AND status = 'Completed'", [appointmentId, req.user.id]);
  if (!found.rows[0]) return res.status(400).json({ message: "You can only rate your own completed visit." });
  const saved = await db.query(
    "INSERT INTO ratings (appointment_id, stars, comment) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING appointment_id",
    [appointmentId, n, String(comment || "").slice(0, 300)]);
  if (!saved.rows[0]) return res.status(409).json({ message: "You already rated this visit." });
  res.json({ ok: true });
}));

// A doctor sees only the ratings of their own visits (no patient names).
router.get("/mine", auth, requireRole("doctor"), wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT a.id, a.appt_date AS date, r.stars, r.comment
     FROM ratings r JOIN appointments a ON a.id = r.appointment_id
     WHERE a.doctor_id = $1 ORDER BY r.created_at DESC`, [req.user.doctorId]);
  res.json(rows);
}));

module.exports = router;