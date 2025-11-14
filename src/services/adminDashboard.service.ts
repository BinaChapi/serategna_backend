// src/services/adminDashboard.service.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export class AdminDashboardService {
  static async getDashboardData() {
    // Parallelize all major queries
    const [
      totalUsers,
      totalWorkers,
      totalClients,
      verifiedWorkers,
      unverifiedWorkers,
      totalJobs,
      completedJobs,
      pendingJobs,
      totalRevenue,
      totalTransactions,
      ratingAgg,
      topWorkers,
      recentJobs,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.worker.count(),
      prisma.user.count({ where: { role: "client" } }),
      prisma.worker.count({ where: { isVerified: true } }),
      prisma.worker.count({ where: { isVerified: false } }),
      prisma.job.count(),
      prisma.job.count({ where: { status: "completed" } }),
      prisma.job.count({ where: { status: "pending" } }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { paymentStatus: "completed" },
      }),
      prisma.payment.count({ where: { paymentStatus: "completed" } }),
      prisma.review.aggregate({
        _avg: { rating: true },
        _count: { id: true },
      }),
      prisma.worker.findMany({
        orderBy: { avgRating: "desc" },
        take: 5,
        include: {
          user: { select: { fullName: true, email: true } },
          skill: { select: { name: true } },
        },
      }),
      prisma.job.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          client: { select: { fullName: true } },
          worker: { include: { user: { select: { fullName: true } } } },
          skill: { select: { name: true } },
        },
      }),
    ]);

    return {
      users: {
        total: totalUsers,
        clients: totalClients,
        workers: totalWorkers,
      },
      workers: {
        verified: verifiedWorkers,
        pending: unverifiedWorkers,
        top: topWorkers,
      },
      jobs: {
        total: totalJobs,
        completed: completedJobs,
        pending: pendingJobs,
        recent: recentJobs,
      },
      revenue: {
        total: totalRevenue._sum.amount || 0,
        transactions: totalTransactions,
      },
      reviews: {
        avgRating: Number(ratingAgg._avg.rating?.toFixed(1)) || 0,
        totalReviews: ratingAgg._count.id,
      },
    };
  }
}
