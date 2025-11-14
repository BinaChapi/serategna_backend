import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware";

const router = Router();

// user endpoints
router.get("/profile", authenticate, UserController.getProfile);
router.put("/profile", authenticate, UserController.updateProfile);
router.put("/change-password", authenticate, UserController.changePassword);
router.put("/deactivate", authenticate, UserController.deactivate);
router.post("/favorites", authenticate, UserController.addFavorite);
router.delete(
  "/favorites/:workerId",
  authenticate,
  UserController.removeFavorite
);

// admin endpoints
router.get("/", authenticate, authorizeAdmin, UserController.getAllUsers);
router.get("/:id", authenticate, authorizeAdmin, UserController.getUserById);
router.put(
  "/:id/deactivate",
  authenticate,
  authorizeAdmin,
  UserController.deactivateUser
);

export default router;
