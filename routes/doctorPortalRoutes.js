// Doctor portal: /api/doctor/*     (mounted at /api/doctor in server.js)
const router = require("express").Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { asyncHandler: h } = require("../middleware/errorHandler");
const c = require("../controllers/doctorPortalController");

router.use(auth, requireRole("doctor"));
router.get("/appointments", h(c.listAppointments));
router.put("/appointments/:id", h(c.updateAppointment));

module.exports = router;
