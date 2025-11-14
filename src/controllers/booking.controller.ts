import { Request, Response } from "express";
import { BookingService } from "../services/booking.service";

export class BookingController {
  static async create(req: Request, res: Response) {
    try {
      const clientId = (req as any).user.id;
      const job = await BookingService.createBooking(clientId, req.body);
      res.status(201).json(job);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async accept(req: Request, res: Response) {
    try {
      const workerId = (req as any).user.id;
      const { id } = req.params;
      const job = await BookingService.acceptBooking(workerId, Number(id));
      res.json(job);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async complete(req: Request, res: Response) {
    try {
      const workerId = (req as any).user.id;
      const { id } = req.params;
      const job = await BookingService.completeJob(workerId, Number(id));
      res.json(job);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async cancel(req: Request, res: Response) {
    try {
      const clientId = (req as any).user.id;
      const { id } = req.params;
      const { reason } = req.body;
      const job = await BookingService.cancelBooking(
        clientId,
        Number(id),
        reason
      );
      res.json(job);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async clientList(req: Request, res: Response) {
    try {
      const clientId = (req as any).user.id;
      const jobs = await BookingService.listClientBookings(clientId);
      res.json(jobs);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async workerList(req: Request, res: Response) {
    try {
      const workerUserId = (req as any).user.id;
      const jobs = await BookingService.listWorkerBookings(workerUserId);
      res.json(jobs);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async get(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const job = await BookingService.getBooking(Number(id));
      res.json(job);
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  }
}
