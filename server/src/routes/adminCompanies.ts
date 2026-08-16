import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import {
  listCompaniesByVerificationStatus,
  getCompanyById,
  setVerificationStatus,
  listVerificationDocuments,
} from "../repositories/companies.js";
import { writeAuditLog } from "../repositories/auditLog.js";
import { rejectSchema, COMPANY_REJECTION_REASONS } from "../validation/admin.js";
import type { VerificationStatus } from "../repositories/companies.js";

export const adminCompaniesRouter = Router();

adminCompaniesRouter.use(requireAuth, requireRole("ADMIN"));

adminCompaniesRouter.get("/reject-reasons", (_req, res) => {
  res.json(COMPANY_REJECTION_REASONS);
});

adminCompaniesRouter.get("/", async (req, res) => {
  const status = (req.query.status as VerificationStatus) || "PENDING";
  const companies = await listCompaniesByVerificationStatus(status);
  const withDocs = await Promise.all(
    companies.map(async (c) => ({
      id: c.id,
      name: c.name,
      industry: c.industry,
      website: c.website,
      verificationStatus: c.verification_status,
      verificationNote: c.verification_note,
      createdAt: c.created_at,
      documents: (await listVerificationDocuments(c.id)).map((d) => ({
        id: d.id,
        docType: d.doc_type,
        fileUrl: d.file_url,
        uploadedAt: d.uploaded_at,
      })),
    })),
  );
  res.json(withDocs);
});

adminCompaniesRouter.post("/:id/verify", async (req, res) => {
  const company = await getCompanyById(req.params.id as string);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  await setVerificationStatus(company.id, "VERIFIED", null);
  await writeAuditLog(req.user!.id, "company.verify", "Company", company.id, company.name);
  res.json({ id: company.id, verificationStatus: "VERIFIED" });
});

adminCompaniesRouter.post("/:id/reject", async (req, res) => {
  const company = await getCompanyById(req.params.id as string);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  const parsed = rejectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "A rejection reason is required" });
    return;
  }
  await setVerificationStatus(company.id, "REJECTED", parsed.data.reason);
  await writeAuditLog(req.user!.id, "company.reject", "Company", company.id, parsed.data.reason);
  res.json({ id: company.id, verificationStatus: "REJECTED" });
});
