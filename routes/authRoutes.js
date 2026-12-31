// /api/auth/*  and  /api/me     (mounted at /api in server.js)
const router = require("express").Router();
const auth = require("../middleware/auth");
const { asyncHandler: h } = require("../middleware/errorHandler");
const c = require("../controllers/authController");

router.post("/auth/login", h(c.login));          // public
router.post("/auth/register", h(c.register));    // public
router.get("/me", auth, h(c.getMe));
router.put("/me", auth, h(c.updateMe));

module.exports = router;
