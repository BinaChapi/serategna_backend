import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";

export class AuthController {
  // POST /api/auth/register
  static async register(req: Request, res: Response) {
    try {
      const { fullName, email, password, phoneNumber } = req.body;
      const result = await AuthService.register(
        fullName,
        email,
        password,
        phoneNumber
      );
      res.status(201).json({
        message: "Registration successful",
        user: result.user,
        token: result.token,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // POST /api/auth/login
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);
      res.json({
        message: "Login successful",
        user: result.user,
        token: result.token,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // POST /api/auth/request-reset
  static async requestPasswordReset(req: Request, res: Response) {
    try {
      const { email } = req.body;
      const result = await AuthService.requestPasswordReset(email);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // POST /api/auth/reset-password
  static async resetPassword(req: Request, res: Response) {
    try {
      const { token, newPassword } = req.body;
      const result = await AuthService.resetPassword(token, newPassword);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // POST /api/v1/auth/forgot-password
  static async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;
      const result = await AuthService.forgotPassword(email);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
