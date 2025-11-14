// src/controllers/adminDashboard.controller.ts
import { Request, Response } from "express";
import { AdminDashboardService } from "../services/adminDashboard.service";

export class AdminDashboardController {
  static async getDashboard(req: Request, res: Response) {
    try {
      const dashboard = await AdminDashboardService.getDashboardData();
      res.json(dashboard);
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  }
}
