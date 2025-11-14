import { Router } from "express";
import { WorkerController } from "../controllers/worker.controller";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware";

const router = Router();

// Worker self actions
router.post("/register", authenticate, WorkerController.register);
router.put("/profile", authenticate, WorkerController.updateProfile);
router.post("/certificates", authenticate, WorkerController.addCertificate);
router.post("/availability", authenticate, WorkerController.setAvailability);
router.get("/dashboard", authenticate, WorkerController.getDashboard);

// Public listings
router.get("/public", WorkerController.listPublic);
router.get("/:id", authenticate, WorkerController.getProfile);

// Admin actions
router.put(
  "/:id/verify",
  authenticate,
  authorizeAdmin,
  WorkerController.verifyWorker
);
router.put(
  "/:id/unverify",
  authenticate,
  authorizeAdmin,
  WorkerController.unverifyWorker
);

export default router;
