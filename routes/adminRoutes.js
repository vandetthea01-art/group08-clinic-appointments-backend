// Admin: /api/admin/*     (mounted at /api/admin in server.js). Every route needs the admin role.
const router = require("express").Router();
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { asyncHandler: h } = require("../middleware/errorHandler");
const c = require("../controllers/adminController");

router.use(auth, requireRole("admin"));

router.get("/stats", h(c.stats));
router.get("/chart", h(c.chart));

router.get("/appointments", h(c.listAppointments));
router.put("/appointments/:id/status", h(c.setAppointmentStatus));

router.post("/doctors", h(c.addDoctor));
router.put("/doctors/:id", h(c.updateDoctor));
router.delete("/doctors/:id", h(c.deleteDoctor));

router.get("/patients", h(c.listPatients));
router.post("/patients", h(c.createPatient));
router.put("/patients/:email", h(c.updatePatient));

router.get("/users", h(c.listUsers));
router.post("/users", h(c.createUser));
router.put("/users/:email/role", h(c.setUserRole));
router.put("/users/:email/password", h(c.resetPassword));
router.delete("/users/:email", h(c.deleteUser));

module.exports = router;
