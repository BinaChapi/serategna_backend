import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export class UserService {
  // Get profile by user ID
  static async getProfile(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        wallet: true,
        favorites: {
          include: {
            worker: {
              include: { skill: true },
            },
          },
        },
      },
    });
    if (!user) throw new Error("User not found");
    return user;
  }

  // Update user profile
  static async updateProfile(userId: number, data: any) {
    const allowedFields = [
      "fullName",
      "phoneNumber",
      "address",
      "latitude",
      "longitude",
      "profilePhotoUrl",
    ];

    const updateData: any = {};
    for (const key of allowedFields) {
      if (data[key] !== undefined) updateData[key] = data[key];
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return updated;
  }

  // Change password (while logged in)
  static async changePassword(
    userId: number,
    oldPassword: string,
    newPassword: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("User not found");

    const valid = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!valid) throw new Error("Old password is incorrect");

    const hash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hash },
    });

    return { message: "Password updated successfully" };
  }

  // Soft delete (deactivate)
  static async deactivateAccount(userId: number) {
    await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });
    return { message: "Account deactivated successfully" };
  }

  // Add worker to favorites
  static async addFavorite(userId: number, workerId: number) {
    // Check worker exists
    const worker = await prisma.worker.findUnique({ where: { id: workerId } });
    if (!worker) throw new Error("Worker not found");

    // Check if already added
    const existing = await prisma.favorite.findFirst({
      where: { userId, workerId },
    });
    if (existing) throw new Error("Already added to favorites");

    // Create favorite
    const fav = await prisma.favorite.create({
      data: { userId, workerId },
    });

    return fav;
  }

  // Remove worker from favorites
  static async removeFavorite(userId: number, workerId: number) {
    const existing = await prisma.favorite.findFirst({
      where: { userId, workerId },
    });
    if (!existing) throw new Error("Favorite not found");

    await prisma.favorite.delete({ where: { id: existing.id } });
    return { message: "Removed from favorites" };
  }

  // 🔹 Admin: get all users
  static async getAllUsers() {
    const users = await prisma.user.findMany({
      include: {
        worker: true,
        wallet: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return users;
  }

  // 🔹 Admin: get user by ID
  static async getUserById(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        worker: true,
        wallet: true,
        favorites: true,
      },
    });
    if (!user) throw new Error("User not found");
    return user;
  }

  // 🔹 Admin: deactivate user
  static async deactivateUser(userId: number) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("User not found");

    await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });

    return { message: "User deactivated successfully" };
  }
}
