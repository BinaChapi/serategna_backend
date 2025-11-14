import { Request, Response } from "express";
import { RatingService } from "../services/rating.service";

export class RatingController {
  static async create(req: Request, res: Response) {
    try {
      const clientId = (req as any).user.id;
      const rating = await RatingService.createRating(clientId, req.body);
      res.status(201).json(rating);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getWorkerRatings(req: Request, res: Response) {
    try {
      const { workerId } = req.params;
      const ratings = await RatingService.getWorkerRating(Number(workerId));
      res.json(ratings);
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  }

  static async deleteReview(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await RatingService.deleteReview(Number(id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
