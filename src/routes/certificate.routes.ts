import { Router } from "express";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware";
import { CertificateController } from "../controllers/certificate.controller";

const router = Router();

// Worker routes
router.post("/", authenticate, CertificateController.addCertificate);
router.get("/my", authenticate, CertificateController.listMyCertificates);
router.delete("/:id", authenticate, CertificateController.deleteCertificate);

// Admin routes
router.put(
  "/:id/verify",
  authenticate,
  authorizeAdmin,
  CertificateController.verifyCertificate
);
router.put(
  "/:id/unverify",
  authenticate,
  authorizeAdmin,
  CertificateController.unverifyCertificate
);

export default router;
