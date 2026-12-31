// Patient appointments: /api/appointments/*     (mounted at /api/appointments in server.js)
const router = require("express").Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { asyncHandler: h } = require("../middleware/errorHandler");
const c = require("../controllers/appointmentController");

router.use(auth);
const patient = requireRole("patient");
router.get("/mine", patient, h(c.listMine));
router.post("/", requireRole("patient", "admin"), h(c.create));
router.put("/:id/cancel", patient, h(c.cancel));
router.put("/:id/reschedule", patient, h(c.reschedule));

module.exports = router;
