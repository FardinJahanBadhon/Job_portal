import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import {
  listJobsForAdmin,
  getJobById,
  adminSetJobStatus,
  type AdminJobListItem,
} from "../repositories/jobs.js";
import { scanForScamKeywords } from "../lib/fraudKeywords.js";
import { writeAuditLog } from "../repositories/auditLog.js";
import { rejectSchema, JOB_REJECTION_REASONS } from "../validation/admin.js";
import type { JobStatus } from "../types.js";

export const adminJobsRouter = Router();

adminJobsRouter.use(requireAuth, requireRole("ADMIN"));

function withFlags(job: AdminJobListItem) {
  const scamHits = scanForScamKeywords(
    [job.title, job.description, job.responsibilities, job.requirements].join(" "),
  );
  return {
    id: job.id,
    title: job.title,
    slug: job.slug,
    companyName: job.company_name,
    status: job.status,
    moderationNote: job.moderation_note,
    deadline: job.deadline,
    createdAt: job.created_at,
    updatedAt: job.updated_at,
    publishedAt: job.published_at,
    flagged: scamHits.length > 0,
    flagReasons: scamHits,
  };
}

adminJobsRouter.get("/reject-reasons", (_req, res) => {
  res.json(JOB_REJECTION_REASONS);
});

adminJobsRouter.get("/", async (req, res) => {
  const status = req.query.status as JobStatus | undefined;
  const q = (req.query.q as string) || undefined;
  const jobs = await listJobsForAdmin(status, q);
  res.json(jobs.map(withFlags));
});

adminJobsRouter.post("/:id/approve", async (req, res) => {
  const job = await getJobById(req.params.id as string);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  if (job.status !== "PENDING") {
    res.status(409).json({ error: `Cannot approve a job with status ${job.status}` });
    return;
  }
  await adminSetJobStatus(job.id, "PUBLISHED", null, true);
  await writeAuditLog(req.user!.id, "job.approve", "Job", job.id, job.title);
  res.json({ id: job.id, status: "PUBLISHED" });
});

adminJobsRouter.post("/:id/reject", async (req, res) => {
  const job = await getJobById(req.params.id as string);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  if (job.status !== "PENDING") {
    res.status(409).json({ error: `Cannot reject a job with status ${job.status}` });
    return;
  }
  const parsed = rejectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "A rejection reason is required" });
    return;
  }
  await adminSetJobStatus(job.id, "REJECTED", parsed.data.reason, false);
  await writeAuditLog(req.user!.id, "job.reject", "Job", job.id, parsed.data.reason);
  res.json({ id: job.id, status: "REJECTED" });
});

adminJobsRouter.post("/:id/close", async (req, res) => {
  const job = await getJobById(req.params.id as string);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  await adminSetJobStatus(job.id, "CLOSED", null, false);
  await writeAuditLog(req.user!.id, "job.force-close", "Job", job.id, job.title);
  res.json({ id: job.id, status: "CLOSED" });
});
