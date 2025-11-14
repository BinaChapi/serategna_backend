import nodemailer from "nodemailer";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";
const JWT_EXPIRES_IN = "7d"; // customize if needed

export class AuthService {
  // Register new user
  static async register(
    fullName: string,
    email: string,
    password: string,
    phoneNumber?: string
  ) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error("Email already registered");

    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { fullName, email, passwordHash: hash, phoneNumber },
    });

    const token = this.generateToken(user.id, user.role);
    return { user, token };
  }

  // Login user
  static async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error("Invalid credentials");

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) throw new Error("Invalid credentials");

    const token = this.generateToken(user.id, user.role);
    await prisma.session.create({
      data: {
        userId: user.id,
        token,
        deviceInfo: "web",
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { user, token };
  }

  // Token generator
  private static generateToken(id: number, role: string) {
    return jwt.sign({ id, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }

  // Verify token
  static verifyToken(token: string) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch {
      throw new Error("Invalid or expired token");
    }
  }

  // Password reset request
  static async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error("No user with that email");

    const token = crypto.randomUUID();
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        resetToken: token,
        expiresAt: new Date(Date.now() + 1000 * 60 * 15), // 15 mins
      },
    });

    // TODO: send token via email
    return { message: "Reset link sent", token };
  }

  // Reset password
  static async resetPassword(token: string, newPassword: string) {
    const reset = await prisma.passwordReset.findFirst({
      where: {
        resetToken: token,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
    });
    if (!reset) throw new Error("Invalid or expired token");

    const hash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: reset.userId },
      data: { passwordHash: hash },
    });

    await prisma.passwordReset.update({
      where: { id: reset.id },
      data: { isUsed: true },
    });

    return { message: "Password reset successful" };
  }

  static async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error("No user with that email");

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        resetToken: token,
        expiresAt,
      },
    });

    // send email with link
    const resetLink = `${
      process.env.FRONTEND_URL || "http://localhost:3000"
    }/reset-password?token=${token}`;

    await AuthService.sendResetEmail(user.email, resetLink);

    return { message: "Password reset link has been sent to your email." };
  }

  private static async sendResetEmail(email: string, resetLink: string) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Serategna Support" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Reset your password",
      html: `
        <p>Hi,</p>
        <p>We received a request to reset your password. Click the link below to choose a new one:</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>This link will expire in 15 minutes.</p>
      `,
    });
  }
}
