import { Router } from "express";
import { RatingController } from "../controllers/rating.controller";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware";

const router = Router();

// client adds rating
router.post("/", authenticate, RatingController.create);

// get worker ratings (public)
router.get("/worker/:workerId", RatingController.getWorkerRatings);

// admin can delete a fake review
router.delete(
  "/:id",
  authenticate,
  authorizeAdmin,
  RatingController.deleteReview
);

export default router;
