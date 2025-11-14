// src/routes/adminDashboard.routes.ts
import { Router } from "express";
import { AdminDashboardController } from "../controllers/adminDashboard.controller";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware";

const router = Router();

router.get(
  "/dashboard",
  authenticate,
  authorizeAdmin,
  AdminDashboardController.getDashboard
);

export default router;
