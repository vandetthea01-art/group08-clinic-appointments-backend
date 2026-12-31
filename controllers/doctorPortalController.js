
const { db, bad } = require("./common");
const { APPOINTMENT_SELECT, one, clashError } = require("./appointmentController");

exports.listAppointments = async (req, res) => {
  const { rows } = await db.query(`${APPOINTMENT_SELECT} WHERE a.doctor_id=$1 ORDER BY a.appt_date, a.appt_time`, [req.user.doctorId]);
  res.json(rows);
};

exports.updateAppointment = async (req, res) => {
  const { status, notes } = req.body || {};
  if (status !== undefined && !["Upcoming","Completed","Cancelled"].includes(status)) bad("Unknown status.");
  try {
    const { rows } = await db.query("UPDATE appointments SET status=COALESCE($1,status), notes=COALESCE($2,notes) WHERE id=$3 AND doctor_id=$4 RETURNING id",
      [status ?? null, notes ?? null, req.params.id, req.user.doctorId]);
    if (!rows[0]) bad("Appointment not found.", 404);
  } catch (e) { clashError(e); }
  res.json(await one(req.params.id));
};

exports.APPOINTMENT_SELECT = APPOINTMENT_SELECT;
