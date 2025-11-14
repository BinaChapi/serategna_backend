// src/controllers/certificate.controller.ts
import { Request, Response } from "express";
import { CertificateService } from "../services/certificate.service";

export class CertificateController {
  static async addCertificate(req: Request, res: Response) {
    try {
      const workerId = (req as any).user.id;
      const cert = await CertificateService.addCertificate(workerId, req.body);
      res.status(201).json(cert);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async listMyCertificates(req: Request, res: Response) {
    try {
      const workerId = (req as any).user.id;
      const certs = await CertificateService.listMyCertificates(workerId);
      res.json(certs);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async deleteCertificate(req: Request, res: Response) {
    try {
      const workerId = (req as any).user.id;
      const { id } = req.params;
      const result = await CertificateService.deleteCertificate(
        workerId,
        Number(id)
      );
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async verifyCertificate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await CertificateService.verifyCertificate(Number(id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async unverifyCertificate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await CertificateService.unverifyCertificate(Number(id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
