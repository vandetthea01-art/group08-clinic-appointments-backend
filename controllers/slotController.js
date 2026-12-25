
const { db, str, bad, plusDays, isDate, isTime, dayName } = require("./common");

const minutesOf = (hhmm) => { const [h, m] = String(hhmm).split(":").map(Number); return h * 60 + m; };
const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;


function buildSlots(cfg) {
  const out = [];
  const step = Number(cfg.duration) || 30;
  const end = minutesOf(cfg.end);
  const bS = cfg.breakStart ? minutesOf(cfg.breakStart) : null;
  const bE = cfg.breakEnd ? minutesOf(cfg.breakEnd) : null;
  for (let t = minutesOf(cfg.start); t + step <= end; t += step) {
    const overlapsBreak = bS !== null && bE !== null && t < bE && t + step > bS;
    if (!overlapsBreak) out.push(toHHMM(t));
  }
  return out;
}

const getCfg = async (id) => (await db.query(
  `SELECT s.days, s.start_time AS start, s.end_time AS "end", s.duration_min AS duration,
   COALESCE(to_char(s.break_start,'HH24:MI'),'') AS "breakStart", COALESCE(to_char(s.break_end,'HH24:MI'),'') AS "breakEnd"
   FROM schedules s JOIN doctors d ON d.id = s.doctor_id AND d.active WHERE s.doctor_id = $1`, [id])).rows[0];

async function slotsFor(doctorId, date, excludeId) {
  const cfg = await getCfg(doctorId);
  const today = plusDays(0);
  if (!cfg || date < today || !cfg.days.includes(dayName(date))) return { working: false, slots: [] };
  const { rows } = await db.query(
    "SELECT appt_time AS t FROM appointments WHERE doctor_id=$1 AND appt_date=$2 AND status='Upcoming' AND id <> $3",
    [doctorId, date, excludeId || ""]);
  const taken = new Set(rows.map((r) => r.t));
  const n = new Date(), now = n.getHours() * 60 + n.getMinutes();
  return { working: true, slots: buildSlots(cfg).map((time) => ({
    time, status: taken.has(time) ? "booked" : date === today && minutesOf(time) <= now ? "past" : "open" })) };
}
const next14 = (id, ex) => Promise.all(Array.from({ length: 14 }, async (_, i) => {
  const date = plusDays(i);
  return { date, ...(await slotsFor(id, date, ex)) };
}));

exports.slots = async (req, res) => {
  const date = str(req.query.date);
  if (!isDate(date)) bad("Please choose a date.");
  res.json(await slotsFor(req.params.id, date, req.query.exclude));
};


exports.availability = async (req, res) => {
  const days = await next14(req.params.id, req.query.exclude);
  res.json(days.map((d) => ({ date: d.date, working: d.working, open: d.slots.filter((x) => x.status === "open").length })));
};


exports.nextAvailable = async (req, res) => {
  for (const d of await next14(req.params.id)) {
    const open = d.slots.find((x) => x.status === "open");
    if (open) return res.json({ date: d.date, time: open.time });
  }
  res.json(null);
};

exports.getSchedule = async (req, res) => {
  if (req.user.role === "doctor" && req.user.doctorId !== req.params.id) bad("You cannot view this schedule.", 403);
  const cfg = await getCfg(req.params.id);
  if (!cfg) bad("Schedule not found.", 404);
  res.json(cfg);
};


exports.saveSchedule = async (req, res) => {
  const b = req.body || {}, id = req.params.id;
  const c = { days: Array.isArray(b.days) ? b.days : [], start: str(b.start), end: str(b.end), duration: Number(b.duration),
    breakStart: str(b.breakStart), breakEnd: str(b.breakEnd) };
  if (!c.days.length || c.days.some((d) => !["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].includes(d))) bad("Choose at least one working day.");
  if (!isTime(c.start) || !isTime(c.end) || c.start >= c.end) bad("End time must be after start time.");
  if ((c.breakStart || c.breakEnd) && (!isTime(c.breakStart) || !isTime(c.breakEnd) || c.breakStart >= c.breakEnd)) bad("Break end must be after break start.");
  if (!Number.isInteger(c.duration) || c.duration < 5 || !buildSlots(c).length) bad("These settings create no slots. Check the times and duration.");
  if (!(await db.query("SELECT 1 FROM doctors WHERE id=$1 AND active", [id])).rows[0]) bad("Doctor not found.", 404);
  await db.query(
    `INSERT INTO schedules VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (doctor_id) DO UPDATE SET
     days=$2, start_time=$3, end_time=$4, duration_min=$5, break_start=$6, break_end=$7`,
    [id, c.days, c.start, c.end, c.duration, c.breakStart || null, c.breakEnd || null]);
  const { rows } = await db.query("SELECT appt_date AS date, appt_time AS time FROM appointments WHERE doctor_id=$1 AND status='Upcoming' AND appt_date >= $2", [id, plusDays(0)]);
  const ok = new Set(buildSlots(c));
  res.json({ schedule: c, outside: rows.filter((r) => !c.days.includes(dayName(r.date)) || !ok.has(r.time)).length });
};

exports.buildSlots = buildSlots;
exports.slotsFor = slotsFor;
