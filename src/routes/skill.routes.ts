// src/routes/skill.routes.ts
import { Router } from "express";
import { SkillController } from "../controllers/skill.controller";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware";

const router = Router();

// public endpoints
router.get("/", SkillController.listSkills);
router.get("/categories", SkillController.listCategories);
router.get("/:id", SkillController.getSkill);

// admin endpoints
router.post(
  "/categories",
  authenticate,
  authorizeAdmin,
  SkillController.createCategory
);
router.post("/", authenticate, authorizeAdmin, SkillController.createSkill);
router.put("/:id", authenticate, authorizeAdmin, SkillController.updateSkill);
router.delete(
  "/:id",
  authenticate,
  authorizeAdmin,
  SkillController.deleteSkill
);

export default router;
