import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class BookingService {
  // 🔹 STEP 1: Client books a worker
  static async createBooking(
    clientId: number,
    data: {
      workerId: number;
      skillId: number;
      title: string;
      description?: string;
      locationAddress?: string;
      latitude?: number;
      longitude?: number;
      priceEstimate?: number;
      scheduledDate?: string;
    }
  ) {
    const worker = await prisma.worker.findUnique({
      where: { id: data.workerId },
      include: { user: true },
    });
    if (!worker || !worker.isVerified)
      throw new Error("Worker not found or not verified");

    const skill = await prisma.skill.findUnique({
      where: { id: data.skillId },
    });
    if (!skill) throw new Error("Skill not found");

    const job = await prisma.job.create({
      data: {
        clientId,
        workerId: data.workerId,
        skillId: data.skillId,
        title: data.title,
        description: data.description ?? "",
        locationAddress: data.locationAddress ?? "",
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        priceEstimate: data.priceEstimate ?? null,
        status: "pending",
        scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : null,
      },
      include: {
        client: { select: { fullName: true } },
        worker: { include: { user: { select: { fullName: true } } } },
        skill: true,
      },
    });

    // optional notification: send to worker
    // await NotificationService.send(worker.userId, "New booking request");

    return job;
  }

  // 🔹 STEP 2: Worker accepts the booking
  static async acceptBooking(workerUserId: number, jobId: number) {
    const worker = await prisma.worker.findUnique({
      where: { userId: workerUserId },
    });
    if (!worker) throw new Error("Worker not found");

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job || job.workerId !== worker.id)
      throw new Error("Unauthorized or job not found");

    if (job.status !== "pending")
      throw new Error("Only pending bookings can be accepted");

    const updated = await prisma.job.update({
      where: { id: jobId },
      data: { status: "in_progress" },
    });

    return updated;
  }

  // 🔹 STEP 3: Worker marks job complete
  static async completeJob(workerUserId: number, jobId: number) {
    const worker = await prisma.worker.findUnique({
      where: { userId: workerUserId },
    });
    if (!worker) throw new Error("Worker not found");

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job || job.workerId !== worker.id)
      throw new Error("Unauthorized or job not found");

    if (job.status !== "in_progress") throw new Error("Job is not in progress");

    const completed = await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "completed",
        completedAt: new Date(),
      },
    });

    return completed;
  }

  // 🔹 STEP 4: Client cancels before start
  static async cancelBooking(clientId: number, jobId: number, reason?: string) {
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job || job.clientId !== clientId)
      throw new Error("Unauthorized or job not found");

    if (job.status !== "pending")
      throw new Error("Cannot cancel after worker accepted");

    const cancelled = await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "cancelled",
        description: job.description + "\nCancelled: " + (reason || ""),
      },
    });

    return cancelled;
  }

  // 🔹 Client views their bookings
  static async listClientBookings(clientId: number) {
    return prisma.job.findMany({
      where: { clientId },
      include: {
        worker: { include: { user: true, skill: true } },
        skill: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // 🔹 Worker views assigned jobs
  static async listWorkerBookings(workerUserId: number) {
    const worker = await prisma.worker.findUnique({
      where: { userId: workerUserId },
    });
    if (!worker) throw new Error("Worker not found");

    return prisma.job.findMany({
      where: { workerId: worker.id },
      include: { client: true, skill: true },
      orderBy: { createdAt: "desc" },
    });
  }

  // 🔹 Get job details
  static async getBooking(jobId: number) {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        client: { select: { fullName: true, email: true } },
        worker: { include: { user: true, skill: true } },
        skill: true,
      },
    });
    if (!job) throw new Error("Job not found");
    return job;
  }
}
