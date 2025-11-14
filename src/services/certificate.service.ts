// src/services/certificate.service.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class CertificateService {
  // 🔹 Worker adds a new certificate
  static async addCertificate(
    userId: number,
    data: {
      title: string;
      issuedBy?: string;
      issueDate?: string;
      expiryDate?: string;
      fileUrl?: string;
    }
  ) {
    // Ensure worker exists
    const worker = await prisma.worker.findUnique({ where: { userId } });
    if (!worker) throw new Error("Worker not found");

    // Create the certificate
    const cert = await prisma.workerCertificate.create({
      data: {
        workerId: worker.id,
        certificateTitle: data.title,
        issuedBy: data.issuedBy,
        issueDate: data.issueDate ? new Date(data.issueDate) : undefined,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
        certificateFileUrl: data.fileUrl,
      },
    });

    return cert;
  }

  // 🔹 List worker’s certificates (self-view)
  static async listMyCertificates(workerId: number) {
    const worker = await prisma.worker.findUnique({
      where: { userId: workerId },
    });
    if (!worker) throw new Error("Worker not found");

    return prisma.workerCertificate.findMany({
      where: { workerId },
      orderBy: { createdAt: "desc" },
    });
  }

  // 🔹 Delete a certificate (only owner or admin)
  static async deleteCertificate(
    workerId: number,
    certId: number,
    isAdmin = false
  ) {
    const cert = await prisma.workerCertificate.findUnique({
      where: { id: certId },
    });
    if (!cert) throw new Error("Certificate not found");

    if (!isAdmin && cert.workerId !== workerId)
      throw new Error("Unauthorized to delete this certificate");

    await prisma.workerCertificate.delete({ where: { id: certId } });
    return { message: "Certificate deleted successfully" };
  }

  // 🔹 Admin verifies a certificate (sets isVerified = true)
  static async verifyCertificate(certId: number) {
    const cert = await prisma.workerCertificate.findUnique({
      where: { id: certId },
    });
    if (!cert) throw new Error("Certificate not found");

    if (cert.isVerified) throw new Error("Certificate already verified");

    const updated = await prisma.workerCertificate.update({
      where: { id: certId },
      data: { isVerified: true },
    });

    return updated;
  }

  // 🔹 Admin un-verifies (revokes) a certificate
  static async unverifyCertificate(certId: number) {
    const cert = await prisma.workerCertificate.findUnique({
      where: { id: certId },
    });
    if (!cert) throw new Error("Certificate not found");

    if (!cert.isVerified) throw new Error("Certificate is not verified");

    const updated = await prisma.workerCertificate.update({
      where: { id: certId },
      data: { isVerified: false },
    });

    return updated;
  }

  // 🔹 Admin or system lists all certificates (optional filtering)
  static async listAllCertificates(filter?: {
    isVerified?: boolean;
    workerId?: number;
  }) {
    const where: any = {};
    if (filter?.isVerified !== undefined) where.isVerified = filter.isVerified;
    if (filter?.workerId) where.workerId = filter.workerId;

    return prisma.workerCertificate.findMany({
      where,
      include: {
        worker: {
          include: {
            user: { select: { fullName: true, email: true } },
            skill: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}
