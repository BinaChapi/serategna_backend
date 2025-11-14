import { Request, Response } from "express";
import { WorkerService } from "../services/worker.service";

export class WorkerController {
  static async register(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { skillId, about } = req.body;
      const worker = await WorkerService.registerWorker(userId, skillId, about);
      res.json(worker);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async updateProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const worker = await WorkerService.updateProfile(userId, req.body);
      res.json(worker);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async addCertificate(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const cert = await WorkerService.addCertificate(userId, req.body);
      res.json(cert);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async listPublic(req: Request, res: Response) {
    try {
      const filter = req.query;
      const workers = await WorkerService.listPublicWorkers(filter);
      res.json(workers);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getProfile(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const requesterId = (req as any).user?.id;
      const worker = await WorkerService.getProfile(Number(id), requesterId);
      res.json(worker);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async setAvailability(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { slots } = req.body;
      const result = await WorkerService.setAvailability(userId, slots);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getDashboard(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const dashboard = await WorkerService.getDashboard(userId);
      res.json(dashboard);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // Admin actions
  static async verifyWorker(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const worker = await WorkerService.verifyWorker(Number(id));
      res.json(worker);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async unverifyWorker(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const worker = await WorkerService.unverifyWorker(Number(id));
      res.json(worker);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
