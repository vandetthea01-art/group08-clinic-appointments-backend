// Catalog: /api/doctors, /api/services, /api/clinics     (mounted at /api in server.js)
const router = require("express").Router();
const auth = require("../middleware/auth");
const { asyncHandler: h } = require("../middleware/errorHandler");
const c = require("../controllers/doctorController");

router.get("/doctors", h(c.listDoctors));
router.get("/services", h(c.listServices));
router.get("/clinics", auth, h(c.listClinics));

module.exports = router;
