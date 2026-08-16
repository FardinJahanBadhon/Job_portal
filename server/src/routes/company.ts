import { Router } from "express";
import multer from "multer";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import {
  getCompanyByOwnerId,
  updateCompanyCore,
  setCompanyLogo,
  setCompanyCover,
  addVerificationDocument,
  listVerificationDocuments,
} from "../repositories/companies.js";
import { companyCoreSchema, VERIFICATION_DOC_TYPES } from "../validation/company.js";
import { storage } from "../lib/storage/index.js";
import type { Request, Response } from "express";

export const companyRouter = Router();

companyRouter.use(requireAuth, requireRole("EMPLOYER"));

const imageUpload = multer({
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      cb(new Error("Only JPEG, PNG, or WebP images are allowed"));
      return;
    }
    cb(null, true);
  },
});

const docUpload = multer({
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.mimetype)) {
      cb(new Error("Only JPEG, PNG, or PDF files are allowed"));
      return;
    }
    cb(null, true);
  },
});

async function getOwnCompany(req: Request, res: Response) {
  const company = await getCompanyByOwnerId(req.user!.id);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return null;
  }
  return company;
}

async function fullCompany(userId: string) {
  const company = await getCompanyByOwnerId(userId);
  if (!company) return null;
  const documents = await listVerificationDocuments(company.id);
  return {
    id: company.id,
    name: company.name,
    logoUrl: company.logo_url,
    coverUrl: company.cover_url,
    industry: company.industry,
    size: company.size,
    foundedYear: company.founded_year,
    website: company.website,
    description: company.description,
    address: company.address,
    districtId: company.district_id,
    verificationStatus: company.verification_status,
    verificationNote: company.verification_note,
    documents: documents.map((d) => ({
      id: d.id,
      docType: d.doc_type,
      fileUrl: d.file_url,
      uploadedAt: d.uploaded_at,
    })),
  };
}

companyRouter.get("/", async (req, res) => {
  const company = await fullCompany(req.user!.id);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  res.json(company);
});

companyRouter.put("/", async (req, res) => {
  const company = await getOwnCompany(req, res);
  if (!company) return;

  const parsed = companyCoreSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  await updateCompanyCore(company.id, parsed.data);
  res.json(await fullCompany(req.user!.id));
});

companyRouter.post("/logo", imageUpload.single("logo"), async (req, res) => {
  const company = await getOwnCompany(req, res);
  if (!company) return;
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  const url = await storage.save(req.file.buffer, req.file.originalname, "company-logos");
  await setCompanyLogo(company.id, url);
  res.json(await fullCompany(req.user!.id));
});

companyRouter.post("/cover", imageUpload.single("cover"), async (req, res) => {
  const company = await getOwnCompany(req, res);
  if (!company) return;
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  const url = await storage.save(req.file.buffer, req.file.originalname, "company-covers");
  await setCompanyCover(company.id, url);
  res.json(await fullCompany(req.user!.id));
});

companyRouter.post("/verification-docs", docUpload.single("document"), async (req, res) => {
  const company = await getOwnCompany(req, res);
  if (!company) return;
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  const docType = req.body.docType;
  if (!VERIFICATION_DOC_TYPES.includes(docType)) {
    res.status(400).json({ error: "Invalid document type" });
    return;
  }
  const url = await storage.save(req.file.buffer, req.file.originalname, "verification-docs");
  await addVerificationDocument(company.id, docType, url);
  res.status(201).json(await fullCompany(req.user!.id));
});
