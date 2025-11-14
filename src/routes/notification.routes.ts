import { Router } from "express";
import { NotificationController } from "../controllers/notification.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.get("/", authenticate, NotificationController.list);
router.put("/:id/read", authenticate, NotificationController.markRead);
router.put("/mark-all", authenticate, NotificationController.markAll);
router.delete("/:id", authenticate, NotificationController.delete);

// Admin route — send notification
router.post("/send", authenticate, authorizeAdmin, NotificationController.send);

export default router;
