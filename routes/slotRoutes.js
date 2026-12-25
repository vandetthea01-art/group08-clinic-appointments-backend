// Availability and schedules: /api/doctors/:id/...     (mounted at /api in server.js)
const router = require("express").Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { asyncHandler: h } = require("../middleware/errorHandler");
const c = require("../controllers/slotController");

router.get("/doctors/:id/availability", auth, h(c.availability));
router.get("/doctors/:id/slots", auth, h(c.slots));
router.get("/doctors/:id/next-available", h(c.nextAvailable));
router.get("/doctors/:id/schedule", auth, requireRole("admin", "doctor"), h(c.getSchedule));
router.put("/doctors/:id/schedule", auth, requireRole("admin"), h(c.saveSchedule));

module.exports = router;
