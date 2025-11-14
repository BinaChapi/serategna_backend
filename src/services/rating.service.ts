import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class RatingService {
  // 🔹 Create a new rating (client -> worker)
  static async createRating(
    clientId: number,
    data: {
      workerId: number;
      jobId?: number;
      rating: number;
      comment?: string;
    }
  ) {
    if (data.rating < 1 || data.rating > 5)
      throw new Error("Rating must be between 1 and 5");

    // ✅ ensure worker exists
    const worker = await prisma.worker.findUnique({
      where: { id: data.workerId },
    });
    if (!worker) throw new Error("Worker not found");

    // ✅ ensure client actually booked this worker (security)
    if (data.jobId) {
      const job = await prisma.job.findUnique({
        where: { id: data.jobId },
      });
      if (!job || job.clientId !== clientId || job.workerId !== data.workerId)
        throw new Error("You can only review completed jobs you booked");
      if (job.status !== "completed")
        throw new Error("Job must be completed before reviewing");
    }

    // ✅ prevent duplicate reviews for same job
    const existing = await prisma.review.findFirst({
      where: {
        clientId,
        workerId: data.workerId,
        jobId: data.jobId ?? undefined,
      },
    });
    if (existing) throw new Error("You have already reviewed this job");

    // ✅ create review
    const review = await prisma.review.create({
      data: {
        clientId,
        workerId: data.workerId,
        jobId: data.jobId,
        rating: data.rating,
        comment: data.comment ?? "",
      },
    });

    // ✅ Update worker’s aggregated rating instantly
    const updatedWorker = await prisma.worker.update({
      where: { id: data.workerId },
      data: {
        avgRating:
          ((worker.avgRating ?? 0) * (worker.totalReviews ?? 0) + data.rating) /
          ((worker.totalReviews ?? 0) + 1),
        totalReviews: { increment: 1 },
      },
    });

    return { review, worker: updatedWorker };
  }

  // 🔹 Get worker’s average rating & total reviews
  static async getWorkerRating(workerId: number) {
    const worker = await prisma.worker.findUnique({
      where: { id: workerId },
      select: {
        id: true,
        avgRating: true,
        totalReviews: true,
        reviews: {
          select: {
            rating: true,
            comment: true,
            createdAt: true,
            client: { select: { fullName: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!worker) throw new Error("Worker not found");

    return {
      workerId: worker.id,
      avgRating: worker.avgRating?.toFixed(1) ?? "0.0",
      totalReviews: worker.totalReviews ?? 0,
      reviews: worker.reviews,
    };
  }

  // 🔹 Delete review (optional, admin only)
  static async deleteReview(reviewId: number) {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new Error("Review not found");

    // Adjust worker’s rating downwards before deleting
    const worker = await prisma.worker.findUnique({
      where: { id: review.workerId },
    });
    if (worker && worker.totalReviews && worker.totalReviews > 1) {
      const newTotal = worker.totalReviews - 1;
      const newAvg =
        ((worker.avgRating ?? 0) * worker.totalReviews - review.rating) /
        newTotal;

      await prisma.worker.update({
        where: { id: worker.id },
        data: {
          avgRating: newAvg,
          totalReviews: newTotal,
        },
      });
    } else if (worker) {
      // if it was their only review
      await prisma.worker.update({
        where: { id: worker.id },
        data: { avgRating: 0, totalReviews: 0 },
      });
    }

    await prisma.review.delete({ where: { id: reviewId } });
    return { message: "Review deleted successfully" };
  }
}
