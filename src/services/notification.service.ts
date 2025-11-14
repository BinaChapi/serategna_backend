import { PrismaClient, NotificationType } from "@prisma/client";

const prisma = new PrismaClient();

export class NotificationService {
  // 🔹 Create a notification for a user
  static async createNotification(data: {
    userId: number;
    type?: NotificationType; // defaults to in_app
    title?: string;
    message: string;
    relatedEntity?: string;
    relatedId?: number;
  }) {
    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type || NotificationType.in_app,
        title: data.title || "Notification",
        message: data.message,
        relatedEntity: data.relatedEntity,
        relatedId: data.relatedId,
      },
    });

    // TODO: Send push/email here in future
    return notification;
  }

  // 🔹 Get all notifications for a user
  static async listUserNotifications(userId: number) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  }

  // 🔹 Mark a notification as read
  static async markAsRead(notificationId: number, userId: number) {
    const notif = await prisma.notification.findUnique({
      where: { id: notificationId },
    });
    if (!notif) throw new Error("Notification not found");
    if (notif.userId !== userId) throw new Error("Unauthorized");

    return prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  // 🔹 Mark all user notifications as read
  static async markAllAsRead(userId: number) {
    const updated = await prisma.notification.updateMany({
      where: { userId },
      data: { isRead: true },
    });
    return { message: `Marked ${updated.count} as read` };
  }

  // 🔹 Delete a notification
  static async deleteNotification(notificationId: number, userId: number) {
    const notif = await prisma.notification.findUnique({
      where: { id: notificationId },
    });
    if (!notif) throw new Error("Notification not found");
    if (notif.userId !== userId) throw new Error("Unauthorized");

    await prisma.notification.delete({ where: { id: notificationId } });
    return { message: "Notification deleted" };
  }

  // 🔹 (Optional) Send push/email notification
  static async sendExternalNotification(
    userId: number,
    title: string,
    message: string
  ) {
    // Later you can integrate with FCM / SendGrid / AWS SES
    console.log(`Push/Email to User ${userId}: ${title} - ${message}`);
  }
}
