import { Router } from "express";
import { BookingController } from "../controllers/booking.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// Client actions
router.post("/", authenticate, BookingController.create);
router.get("/client", authenticate, BookingController.clientList);
router.post("/:id/cancel", authenticate, BookingController.cancel);

// Worker actions
router.get("/worker", authenticate, BookingController.workerList);
router.post("/:id/accept", authenticate, BookingController.accept);
router.post("/:id/complete", authenticate, BookingController.complete);

// Common
router.get("/:id", authenticate, BookingController.get);

export default router;
