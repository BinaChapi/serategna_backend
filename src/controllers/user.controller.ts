import { Request, Response } from "express";
import { UserService } from "../services/user.service";

export class UserController {
  static async getProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const profile = await UserService.getProfile(userId);
      res.json(profile);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async updateProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const data = req.body;
      const updated = await UserService.updateProfile(userId, data);
      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async changePassword(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { oldPassword, newPassword } = req.body;
      const result = await UserService.changePassword(
        userId,
        oldPassword,
        newPassword
      );
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async deactivate(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const result = await UserService.deactivateAccount(userId);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async addFavorite(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { workerId } = req.body;
      const fav = await UserService.addFavorite(userId, workerId);
      res.json(fav);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async removeFavorite(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { workerId } = req.params;
      const result = await UserService.removeFavorite(
        userId,
        parseInt(workerId)
      );
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // 🔹 Admin: get all users
  static async getAllUsers(req: Request, res: Response) {
    try {
      const users = await UserService.getAllUsers();
      res.json(users);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // 🔹 Admin: get user by ID
  static async getUserById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = await UserService.getUserById(Number(id));
      res.json(user);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // 🔹 Admin: deactivate user by ID
  static async deactivateUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await UserService.deactivateUser(Number(id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
