import { Request, Response } from "express";
import { NotificationService } from "../services/notification.service";

export class NotificationController {
  static async list(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const notifications = await NotificationService.listUserNotifications(
        userId
      );
      res.json(notifications);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async markRead(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { id } = req.params;
      const updated = await NotificationService.markAsRead(Number(id), userId);
      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async markAll(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const result = await NotificationService.markAllAsRead(userId);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { id } = req.params;
      const result = await NotificationService.deleteNotification(
        Number(id),
        userId
      );
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
  
  static async send(req: Request, res: Response) {
  try {
    const { userId, title, message } = req.body;
    if (!userId || !message)
      return res.status(400).json({ error: "userId and message are required" });

    const notif = await NotificationService.createNotification({
      userId,
      title: title || "Admin Message",
      message,
    });

    res.status(201).json({
      success: true,
      message: "Notification sent successfully",
      notif,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

}
