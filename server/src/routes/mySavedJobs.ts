import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import { getSeekerProfileByUserId } from "../repositories/seekerProfiles.js";
import { listSavedJobs } from "../repositories/savedJobs.js";

export const mySavedJobsRouter = Router();

mySavedJobsRouter.use(requireAuth, requireRole("SEEKER"));

mySavedJobsRouter.get("/", async (req, res) => {
  const profile = await getSeekerProfileByUserId(req.user!.id);
  if (!profile) {
    res.json([]);
    return;
  }
  const saved = await listSavedJobs(profile.id);
  res.json(
    saved.map((j) => ({
      id: j.id,
      title: j.title,
      slug: j.slug,
      companyName: j.company_name,
      companyLogoUrl: j.company_logo_url,
      employmentType: j.employment_type,
      deadline: j.deadline,
      status: j.status,
      savedAt: j.saved_at,
    })),
  );
});
