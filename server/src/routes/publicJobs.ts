import { Router } from "express";
import { requireAuth, requireRole, optionalAuth } from "../middleware/requireAuth.js";
import {
  expireOverdueJobs,
  searchPublicJobs,
  getJobBySlug,
  getJobById,
} from "../repositories/jobs.js";
import { getCompanyById } from "../repositories/companies.js";
import { getSeekerProfileByUserId } from "../repositories/seekerProfiles.js";
import {
  createApplication,
  findApplication,
  reviveApplication,
} from "../repositories/applications.js";
import { saveJob, unsaveJob, isJobSaved } from "../repositories/savedJobs.js";
import { createFraudReport } from "../repositories/fraudReports.js";
import { jobSearchQuerySchema, applySchema, reportJobSchema } from "../validation/application.js";
import { buildCvData } from "../lib/cvData.js";
import { generateCvPdf } from "../lib/pdf/generateCv.js";
import { storage } from "../lib/storage/index.js";
import type { JobRow } from "../types.js";

export const publicJobsRouter = Router();

const MIN_COMPLETENESS_TO_APPLY = 50;

function serializePublicJob(job: JobRow & { company_name?: string; company_logo_url?: string | null }) {
  return {
    id: job.id,
    title: job.title,
    slug: job.slug,
    companyId: job.company_id,
    companyName: job.company_name,
    companyLogoUrl: job.company_logo_url ?? null,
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
    publishedAt: job.published_at,
  };
}

publicJobsRouter.get("/", async (req, res) => {
  const parsed = jobSearchQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid search parameters" });
    return;
  }
  const { sort, page, pageSize, ...filters } = parsed.data;

  await expireOverdueJobs();
  const { jobs, total } = await searchPublicJobs(filters, sort, page, pageSize);

  res.json({
    jobs: jobs.map(serializePublicJob),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
});

publicJobsRouter.get("/:slug", async (req, res) => {
  const job = await getJobBySlug(req.params.slug as string);
  if (!job || job.status !== "PUBLISHED") {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  const company = await getCompanyById(job.company_id);
  res.json(
    serializePublicJob({
      ...job,
      company_name: company?.name,
      company_logo_url: company?.logo_url ?? null,
    }),
  );
});

publicJobsRouter.post("/:id/apply", requireAuth, requireRole("SEEKER"), async (req, res) => {
  const job = await getJobById(req.params.id as string);
  if (!job || job.status !== "PUBLISHED") {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  const parsed = applySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const profile = await getSeekerProfileByUserId(req.user!.id);
  if (!profile) {
    res.status(404).json({ error: "Complete your profile before applying" });
    return;
  }
  if (profile.profile_completeness < MIN_COMPLETENESS_TO_APPLY) {
    res.status(403).json({
      error: `Your profile is ${profile.profile_completeness}% complete. Reach ${MIN_COMPLETENESS_TO_APPLY}% before applying.`,
    });
    return;
  }

  const existing = await findApplication(job.id, profile.id);
  if (existing && existing.status !== "WITHDRAWN") {
    res.status(409).json({ error: "You've already applied to this job" });
    return;
  }

  const cvData = await buildCvData(req.user!.id);
  const pdf = await generateCvPdf(cvData!);
  const cvUrl = await storage.save(pdf, "cv.pdf", "cv-snapshots");

  if (existing) {
    await reviveApplication(existing.id, parsed.data.coverLetter ?? null, cvUrl);
    res.status(201).json({ id: existing.id, message: "Application submitted." });
    return;
  }

  const applicationId = await createApplication(
    job.id,
    profile.id,
    parsed.data.coverLetter ?? null,
    cvUrl,
  );

  res.status(201).json({ id: applicationId, message: "Application submitted." });
});

publicJobsRouter.post("/:id/save", requireAuth, requireRole("SEEKER"), async (req, res) => {
  const profile = await getSeekerProfileByUserId(req.user!.id);
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }
  await saveJob(profile.id, req.params.id as string);
  res.status(204).end();
});

publicJobsRouter.delete("/:id/save", requireAuth, requireRole("SEEKER"), async (req, res) => {
  const profile = await getSeekerProfileByUserId(req.user!.id);
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }
  await unsaveJob(profile.id, req.params.id as string);
  res.status(204).end();
});

publicJobsRouter.get("/:id/saved", requireAuth, requireRole("SEEKER"), async (req, res) => {
  const profile = await getSeekerProfileByUserId(req.user!.id);
  if (!profile) {
    res.json({ saved: false });
    return;
  }
  res.json({ saved: await isJobSaved(profile.id, req.params.id as string) });
});

publicJobsRouter.post("/:id/report", optionalAuth, async (req, res) => {
  const job = await getJobById(req.params.id as string);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  const parsed = reportJobSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  await createFraudReport(job.id, req.user?.id ?? null, parsed.data.reason);
  res.status(201).json({ message: "Thanks — our team will review this listing." });
});
