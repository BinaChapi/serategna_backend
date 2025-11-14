import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import workerRoutes from "./routes/worker.routes";
import skillRoutes from "./routes/skill.routes";
import certificateRoutes from "./routes/certificate.routes";
import bookingRoutes from "./routes/booking.routes";
import ratingRoutes from "./routes/rating.routes";
import adminDashboardRoutes from "./routes/adminDashboard.routes";
import notificationRoutes from "./routes/notification.routes";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes (later we’ll import your auth, worker, admin routes here)

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/users", userRoutes);

app.use("/api/v1/workers", workerRoutes);

app.use("/api/v1/skills", skillRoutes);

app.use("/api/v1/certificates", certificateRoutes);

app.use("/api/v1/bookings", bookingRoutes);

app.use("/api/v1/ratings", ratingRoutes);

app.use("/api/v1/admin", adminDashboardRoutes);

app.use("/api/v1/notifications", notificationRoutes);

app.get("/", (req, res) => {
  res.send("✅ Backend server is running successfully!");
});

export default app;
