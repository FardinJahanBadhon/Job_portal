import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import { getSeekerProfileByUserId } from "../repositories/seekerProfiles.js";
import { listApplicationsBySeeker, withdrawApplication } from "../repositories/applications.js";

export const myApplicationsRouter = Router();

myApplicationsRouter.use(requireAuth, requireRole("SEEKER"));

myApplicationsRouter.get("/", async (req, res) => {
  const profile = await getSeekerProfileByUserId(req.user!.id);
  if (!profile) {
    res.json([]);
    return;
  }
  const applications = await listApplicationsBySeeker(profile.id);
  res.json(
    applications.map((a) => ({
      id: a.id,
      jobId: a.job_id,
      jobTitle: a.job_title,
      jobSlug: a.job_slug,
      jobStatus: a.job_status,
      companyName: a.company_name,
      coverLetter: a.cover_letter,
      cvSnapshotUrl: a.cv_snapshot_url,
      status: a.status,
      statusUpdatedAt: a.status_updated_at,
      appliedAt: a.applied_at,
    })),
  );
});

myApplicationsRouter.post("/:id/withdraw", async (req, res) => {
  const profile = await getSeekerProfileByUserId(req.user!.id);
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }
  const ok = await withdrawApplication(req.params.id as string, profile.id);
  if (!ok) {
    res.status(409).json({ error: "This application can't be withdrawn" });
    return;
  }
  res.status(204).end();
});
