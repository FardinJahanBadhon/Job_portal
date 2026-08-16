import { Router } from "express";
import path from "node:path";
import { ZipArchive } from "archiver";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import { getCompanyByOwnerId } from "../repositories/companies.js";
import { getJobById } from "../repositories/jobs.js";
import {
  listApplicantsForJob,
  getApplicationById,
  markApplicationViewed,
  setApplicationStatus,
  type ApplicantFilters,
  type ApplicantSort,
} from "../repositories/applications.js";
import { applicationStatusSchema } from "../validation/application.js";
import { UPLOADS_ROOT } from "../lib/storage/index.js";
import { getSeekerProfileById } from "../repositories/seekerProfiles.js";
import { buildCvData } from "../lib/cvData.js";
import type { Request, Response } from "express";

export const employerApplicantsRouter = Router({ mergeParams: true });

employerApplicantsRouter.use(requireAuth, requireRole("EMPLOYER"));

async function getOwnedJob(req: Request, res: Response) {
  const company = await getCompanyByOwnerId(req.user!.id);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return null;
  }
  const job = await getJobById(req.params.jobId as string);
  if (!job || job.company_id !== company.id) {
    res.status(404).json({ error: "Job not found" });
    return null;
  }
  return job;
}

function fileUrlToPath(fileUrl: string): string {
  // fileUrl looks like "/uploads/cv-snapshots/<uuid>.pdf"
  return path.join(UPLOADS_ROOT, fileUrl.replace(/^\/uploads\//, ""));
}

employerApplicantsRouter.get("/", async (req, res) => {
  const job = await getOwnedJob(req, res);
  if (!job) return;

  const filters: ApplicantFilters = {
    minExperienceYears: req.query.minExperienceYears
      ? Number(req.query.minExperienceYears)
      : undefined,
    educationLevel: (req.query.educationLevel as string) || undefined,
    districtId: (req.query.districtId as string) || undefined,
    skill: (req.query.skill as string) || undefined,
  };
  const sort = (req.query.sort as ApplicantSort) || "appliedDate";

  const applicants = await listApplicantsForJob(job.id, filters, sort);
  res.json(
    applicants.map((a) => ({
      id: a.id,
      seekerProfileId: a.seeker_profile_id,
      fullName: a.full_name,
      headline: a.headline,
      photoUrl: a.photo_url,
      districtId: a.district_id,
      email: a.email,
      totalExperienceYears: Math.round(a.total_experience_years * 10) / 10,
      status: a.status,
      coverLetter: a.cover_letter,
      appliedAt: a.applied_at,
      statusUpdatedAt: a.status_updated_at,
    })),
  );
});

employerApplicantsRouter.get("/download-all", async (req, res) => {
  const job = await getOwnedJob(req, res);
  if (!job) return;

  const applicants = await listApplicantsForJob(job.id, {}, "appliedDate");
  res.setHeader("Content-Type", "application/zip");
  res.setHeader("Content-Disposition", `attachment; filename="${job.slug}-cvs.zip"`);

  const archive = new ZipArchive();
  archive.pipe(res);
  for (const applicant of applicants) {
    const app = await getApplicationById(applicant.id);
    if (app?.cv_snapshot_url) {
      const safeName = applicant.full_name.replace(/[^a-z0-9]+/gi, "-");
      archive.file(fileUrlToPath(app.cv_snapshot_url), { name: `${safeName}.pdf` });
    }
  }
  await archive.finalize();
});

employerApplicantsRouter.get("/:applicationId", async (req, res) => {
  const job = await getOwnedJob(req, res);
  if (!job) return;

  const application = await getApplicationById(req.params.applicationId as string);
  if (!application || application.job_id !== job.id) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  await markApplicationViewed(application.id);
  const updated = await getApplicationById(application.id);

  const profile = await getSeekerProfileById(updated!.seeker_profile_id);
  const cvData = profile ? await buildCvData(profile.user_id) : null;

  res.json({
    id: updated!.id,
    seekerProfileId: updated!.seeker_profile_id,
    coverLetter: updated!.cover_letter,
    cvSnapshotUrl: updated!.cv_snapshot_url,
    status: updated!.status,
    appliedAt: updated!.applied_at,
    fullName: cvData?.fullName ?? "Unknown applicant",
    headline: cvData?.headline ?? null,
    email: cvData?.email ?? null,
    phone: cvData?.phone ?? null,
    presentAddress: cvData?.presentAddress ?? null,
    expectedSalaryMin: cvData?.expectedSalaryMin ?? null,
    expectedSalaryMax: cvData?.expectedSalaryMax ?? null,
    photoUrl: profile?.photo_url ?? null,
    educations: cvData?.educations ?? [],
    workExperiences: cvData?.workExperiences ?? [],
    skills: cvData?.skills ?? [],
    languages: cvData?.languages ?? [],
  });
});

employerApplicantsRouter.get("/:applicationId/cv", async (req, res) => {
  const job = await getOwnedJob(req, res);
  if (!job) return;

  const application = await getApplicationById(req.params.applicationId as string);
  if (!application || application.job_id !== job.id || !application.cv_snapshot_url) {
    res.status(404).json({ error: "CV not found" });
    return;
  }

  res.sendFile(fileUrlToPath(application.cv_snapshot_url));
});

employerApplicantsRouter.post("/:applicationId/status", async (req, res) => {
  const job = await getOwnedJob(req, res);
  if (!job) return;

  const application = await getApplicationById(req.params.applicationId as string);
  if (!application || application.job_id !== job.id) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const parsed = applicationStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }

  await setApplicationStatus(application.id, parsed.data.status);
  res.json({ id: application.id, status: parsed.data.status });
});
