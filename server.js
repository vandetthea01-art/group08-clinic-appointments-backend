process.env.TZ = process.env.TZ || "Asia/Phnom_Penh";
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", service: "clinicease-api" }),
);

app.use("/api", require("./routes/authRoutes"));
app.use("/api", require("./routes/doctorRoutes"));
app.use("/api", require("./routes/slotRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));
app.use("/api/doctor", require("./routes/doctorPortalRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/ratings", require("./routes/ratingRoutes"));

app.use("/api", notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 3000;
if (!process.env.JWT_SECRET)
  console.warn(
    "WARNING: JWT_SECRET is not set. Copy .env.example to .env first.",
  );
app.listen(port, () =>
  console.log(`ClinicEase API listening on http://localhost:${port}`),
);
