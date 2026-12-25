
const db = require("../config/db");
const DOCTOR_SELECT = `
  SELECT id, name, specialty, service, bio, photo,
         years, years AS "experienceYears", experience_summary AS "experienceSummary",
         skills, education, certifications, highlights,
         room, languages, qualification,
         fee, fee AS "consultationFee", rating, review_count AS "reviewCount"
  FROM doctors`;
exports.listDoctors = async (_req, res) => {
  const { rows } = await db.query(`${DOCTOR_SELECT} WHERE active ORDER BY length(id), id`);
  res.json(rows);
};

exports.listServices = async (_req, res) => {
  const { rows } = await db.query(`SELECT icon, name, description AS "desc" FROM services ORDER BY id`);
  res.json(rows);
};

exports.listClinics = async (_req, res) => {
  const { rows } = await db.query("SELECT name FROM clinics ORDER BY id");
  res.json(rows.map((r) => r.name));
};

exports.DOCTOR_SELECT = DOCTOR_SELECT;
