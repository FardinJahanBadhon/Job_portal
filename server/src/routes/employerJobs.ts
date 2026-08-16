import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import { getCompanyByOwnerId } from "../repositories/companies.js";
import {
  createDraftJob,
  generateUniqueSlug,
  getJobById,
  listJobsByCompany,
  updateJobCore,
  setJobStatus,
  deleteJob,
  cloneJob,
  getSubmissionBlockers,
} from "../repositories/jobs.js";
import { createJobSchema, jobCoreSchema } from "../validation/job.js";
import { scanForScamKeywords } from "../lib/fraudKeywords.js";
import type { JobRow, JobStatus } from "../types.js";
import type { Request, Response } from "express";

export const employerJobsRouter = Router();

employerJobsRouter.use(requireAuth, requireRole("EMPLOYER"));

function serializeJob(job: JobRow) {
  return {
    id: job.id,
    title: job.title,
    slug: job.slug,
    categoryId: job.category_id,
    employmentType: job.employment_type,
    vacancyCount: job.vacancy_count,
    experienceMinYears: job.experience_min_years,
    experienceMaxYears: job.experience_max_years,
    educationLevel: job.education_level,
    description: job.description,
    responsibilities: job.responsibilities,
    requirements: job.requirements,
    districtId: job.district_id,
    isRemote: Boolean(job.is_remote),
    salaryMin: job.salary_min,
    salaryMax: job.salary_max,
    salaryNegotiable: Boolean(job.salary_negotiable),
    salaryPeriod: job.salary_period,
    genderPreference: job.gender_preference,
    ageMin: job.age_min,
    ageMax: job.age_max,
    preferenceJustification: job.preference_justification,
    benefits: job.benefits,
    deadline: job.deadline,
    status: job.status,
    moderationNote: job.moderation_note,
    createdAt: job.created_at,
    updatedAt: job.updated_at,
    publishedAt: job.published_at,
  };
}

async function getOwnCompanyId(req: Request, res: Response): Promise<string | null> {
  const company = await getCompanyByOwnerId(req.user!.id);
  if (!company) {
    res.status(404).json({ error: "Create your company profile first" });
    return null;
  }
  return company.id;
}

async function getOwnJob(req: Request, res: Response, companyId: string): Promise<JobRow | null> {
  const job = await getJobById(req.params.id as string);
  if (!job || job.company_id !== companyId) {
    res.status(404).json({ error: "Job not found" });
    return null;
  }
  return job;
}

employerJobsRouter.get("/", async (req, res) => {
  const companyId = await getOwnCompanyId(req, res);
  if (!companyId) return;
  const status = req.query.status as JobStatus | undefined;
  const jobs = await listJobsByCompany(companyId, status);
  res.json(jobs.map(serializeJob));
});

employerJobsRouter.get("/:id", async (req, res) => {
  const companyId = await getOwnCompanyId(req, res);
  if (!companyId) return;
  const job = await getOwnJob(req, res, companyId);
  if (!job) return;
  res.json(serializeJob(job));
});

employerJobsRouter.post("/", async (req, res) => {
  const companyId = await getOwnCompanyId(req, res);
  if (!companyId) return;

  const parsed = createJobSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  const company = await getCompanyByOwnerId(req.user!.id);
  const slug = await generateUniqueSlug(parsed.data.title, company!.name);
  const id = await createDraftJob(
    companyId,
    req.user!.id,
    parsed.data.title,
    slug,
    parsed.data.categoryId,
  );
  const job = await getJobById(id);
  res.status(201).json(serializeJob(job!));
});

employerJobsRouter.put("/:id", async (req, res) => {
  const companyId = await getOwnCompanyId(req, res);
  if (!companyId) return;
  const existing = await getOwnJob(req, res, companyId);
  if (!existing) return;

  const parsed = jobCoreSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  await updateJobCore(existing.id, companyId, {
    ...parsed.data,
    deadline: parsed.data.deadline,
  });

  // Editing a live job sends it back for re-approval rather than silently changing
  // what's already public — closes the bait-and-switch loophole this catalog treats
  // anti-fraud as first-class for.
  if (existing.status === "PUBLISHED") {
    await setJobStatus(existing.id, companyId, "PENDING", { clearModerationNote: true });
  }

  const job = await getJobById(existing.id);
  res.json(serializeJob(job!));
});

employerJobsRouter.post("/:id/submit", async (req, res) => {
  const companyId = await getOwnCompanyId(req, res);
  if (!companyId) return;
  const job = await getOwnJob(req, res, companyId);
  if (!job) return;

  if (job.status !== "DRAFT" && job.status !== "REJECTED") {
    res.status(409).json({ error: `Cannot submit a job with status ${job.status}` });
    return;
  }

  const blockers = getSubmissionBlockers(job);
  if (blockers.length > 0) {
    res.status(400).json({ error: "Job is incomplete", missingFields: blockers });
    return;
  }

  const company = await getCompanyByOwnerId(req.user!.id);
  const scamHits = scanForScamKeywords(
    [job.title, job.description, job.responsibilities, job.requirements].join(" "),
  );

  // Verified employers with a clean listing skip the queue; everyone else (and any
  // listing that trips the scam-keyword scan, regardless of verification) goes to
  // PENDING for a human to look at.
  if (company?.verification_status === "VERIFIED" && scamHits.length === 0) {
    await setJobStatus(job.id, companyId, "PUBLISHED", {
      clearModerationNote: true,
      setPublishedAt: true,
    });
  } else {
    await setJobStatus(job.id, companyId, "PENDING", { clearModerationNote: true });
  }

  const updated = await getJobById(job.id);
  res.json(serializeJob(updated!));
});

employerJobsRouter.post("/:id/close", async (req, res) => {
  const companyId = await getOwnCompanyId(req, res);
  if (!companyId) return;
  const job = await getOwnJob(req, res, companyId);
  if (!job) return;

  if (job.status !== "PUBLISHED") {
    res.status(409).json({ error: `Cannot close a job with status ${job.status}` });
    return;
  }

  await setJobStatus(job.id, companyId, "CLOSED");
  const updated = await getJobById(job.id);
  res.json(serializeJob(updated!));
});

employerJobsRouter.post("/:id/clone", async (req, res) => {
  const companyId = await getOwnCompanyId(req, res);
  if (!companyId) return;
  const company = await getCompanyByOwnerId(req.user!.id);
  const newId = await cloneJob(req.params.id as string, companyId, company!.name, req.user!.id);
  if (!newId) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  const job = await getJobById(newId);
  res.status(201).json(serializeJob(job!));
});

employerJobsRouter.delete("/:id", async (req, res) => {
  const companyId = await getOwnCompanyId(req, res);
  if (!companyId) return;
  const ok = await deleteJob(req.params.id as string, companyId);
  if (!ok) {
    res.status(409).json({ error: "Only draft jobs can be deleted" });
    return;
  }
  res.status(204).end();
});
