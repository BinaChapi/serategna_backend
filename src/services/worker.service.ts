import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class WorkerService {
  // 🔹 Convert a user to a worker (if not already one)
  static async registerWorker(userId: number, skillId: number, about?: string) {
    const existing = await prisma.worker.findUnique({ where: { userId } });
    if (existing) throw new Error("User is already registered as a worker");

    const worker = await prisma.worker.create({
      data: {
        userId,
        skillId,
        about: about || "",
        isPublic: false,
        isVerified: false,
        profileCompleteness: 0,
      },
      include: { skill: true, user: true },
    });

    // Update user role → 'worker'
    await prisma.user.update({
      where: { id: userId },
      data: { role: "worker" },
    });

    return worker;
  }

  // 🔹 Update worker profile
  static async updateProfile(userId: number, data: any) {
    const worker = await prisma.worker.findUnique({ where: { userId } });
    if (!worker) throw new Error("Worker profile not found");

    const fields = [
      "about",
      "hourlyRate",
      "experienceYears",
      "latitude",
      "longitude",
      "isPublic",
    ];

    const updateData: any = {};
    for (const key of fields)
      if (data[key] !== undefined) updateData[key] = data[key];

    const updated = await prisma.worker.update({
      where: { id: worker.id },
      data: updateData,
      include: { user: true, skill: true },
    });

    return updated;
  }

  // 🔹 Upload or add certificate
  static async addCertificate(userId: number, payload: any) {
    const worker = await prisma.worker.findUnique({ where: { userId } });
    if (!worker) throw new Error("Worker profile not found");

    const cert = await prisma.workerCertificate.create({
      data: {
        workerId: worker.id,
        certificateTitle: payload.title,
        issuedBy: payload.issuedBy,
        issueDate: payload.issueDate ? new Date(payload.issueDate) : undefined,
        expiryDate: payload.expiryDate
          ? new Date(payload.expiryDate)
          : undefined,
        certificateFileUrl: payload.fileUrl,
        isVerified: false,
      },
    });

    return cert;
  }

  // 🔹 Get worker profile (public or self)
  static async getProfile(workerId: number, requesterId?: number) {
    const worker = await prisma.worker.findUnique({
      where: { id: workerId },
      include: {
        user: { select: { fullName: true, email: true, phoneNumber: true } },
        skill: true,
        reviews: true,
        certificates: true,
      },
    });

    if (!worker) throw new Error("Worker not found");

    // If the worker is not public or verified and requester isn't the same user
    if (!worker.isPublic && worker.userId !== requesterId) {
      throw new Error("This worker profile is not public");
    }

    return worker;
  }

  // 🔹 List all public/verified workers (for clients)
  static async listPublicWorkers(filter?: any) {
    const where: any = {
      isPublic: true,
      isVerified: true,
    };

    if (filter?.skillId) where.skillId = filter.skillId;

    const workers = await prisma.worker.findMany({
      where,
      include: {
        user: {
          select: {
            fullName: true,
            profilePhotoUrl: true,
            latitude: true,
            longitude: true,
          },
        },
        skill: true,
        reviews: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return workers;
  }

  // 🔹 Update availability
  static async setAvailability(userId: number, slots: any[]) {
    const worker = await prisma.worker.findUnique({ where: { userId } });
    if (!worker) throw new Error("Worker profile not found");

    // Remove old availability
    await prisma.workerAvailability.deleteMany({
      where: { workerId: worker.id },
    });

    // Add new slots
    const created = await prisma.workerAvailability.createMany({
      data: slots.map((s) => ({
        workerId: worker.id,
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
    });

    return { message: "Availability updated", count: created.count };
  }

  // 🔹 Admin verify worker
  static async verifyWorker(workerId: number) {
    const worker = await prisma.worker.update({
      where: { id: workerId },
      data: { isVerified: true },
    });
    return worker;
  }

  // 🔹 Admin reject/unverify worker
  static async unverifyWorker(workerId: number) {
    const worker = await prisma.worker.update({
      where: { id: workerId },
      data: { isVerified: false },
    });
    return worker;
  }

  // 🔹 Get worker dashboard (self)
  static async getDashboard(userId: number) {
    const worker = await prisma.worker.findUnique({
      where: { userId },
      include: {
        jobs: true,
        reviews: true,
        paymentsReceived: true,
      },
    });
    if (!worker) throw new Error("Worker profile not found");

    return {
      totalJobs: worker.jobs.length,
      totalReviews: worker.reviews.length,
      totalEarnings: worker.paymentsReceived.reduce(
        (acc, p) => acc + p.amount,
        0
      ),
    };
  }
}
