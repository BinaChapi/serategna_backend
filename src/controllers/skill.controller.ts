// src/controllers/skill.controller.ts
import { Request, Response } from "express";
import { SkillService } from "../services/skill.service";

export class SkillController {
  static async createCategory(req: Request, res: Response) {
    try {
      const { name, description, iconUrl } = req.body;
      const cat = await SkillService.createCategory(name, description, iconUrl);
      res.status(201).json(cat);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async listCategories(req: Request, res: Response) {
    try {
      const cats = await SkillService.listCategories();
      res.json(cats);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async createSkill(req: Request, res: Response) {
    try {
      const { name, description, categoryId, iconUrl } = req.body;
      const skill = await SkillService.createSkill(
        name,
        description,
        categoryId,
        iconUrl
      );
      res.status(201).json(skill);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async listSkills(req: Request, res: Response) {
    try {
      const q = req.query.q as string | undefined;
      const categoryId = req.query.categoryId
        ? Number(req.query.categoryId)
        : undefined;
      const skip = req.query.skip ? Number(req.query.skip) : undefined;
      const take = req.query.take ? Number(req.query.take) : undefined;
      const skills = await SkillService.listSkills({
        q,
        categoryId,
        skip,
        take,
      });
      res.json(skills);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getSkill(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const skill = await SkillService.getSkill(Number(id));
      res.json(skill);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async updateSkill(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const payload = req.body;
      const updated = await SkillService.updateSkill(Number(id), payload);
      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async deleteSkill(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await SkillService.deleteSkill(Number(id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
