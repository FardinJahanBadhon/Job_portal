import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { clearSessionCookie } from "../lib/auth/cookies.js";
import { deactivateUser, deleteUser, findUserById } from "../repositories/users.js";
import { getSeekerProfileByUserId } from "../repositories/seekerProfiles.js";
import { listEducations } from "../repositories/educations.js";
import { listWorkExperiences } from "../repositories/workExperiences.js";
import { listSkills } from "../repositories/skills.js";
import { listLanguages } from "../repositories/languages.js";
import { getCompanyByOwnerId } from "../repositories/companies.js";

export const accountRouter = Router();

accountRouter.use(requireAuth);

accountRouter.post("/deactivate", async (req, res) => {
  await deactivateUser(req.user!.id);
  clearSessionCookie(res);
  res.json({ message: "Account deactivated. Log in again any time to reactivate it." });
});

accountRouter.get("/export", async (req, res) => {
  const user = await findUserById(req.user!.id);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const exportData: Record<string, unknown> = {
    account: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      createdAt: user.created_at,
    },
  };

  if (user.role === "SEEKER") {
    const profile = await getSeekerProfileByUserId(user.id);
    if (profile) {
      const [educations, workExperiences, skills, languages] = await Promise.all([
        listEducations(profile.id),
        listWorkExperiences(profile.id),
        listSkills(profile.id),
        listLanguages(profile.id),
      ]);
      exportData.profile = profile;
      exportData.educations = educations;
      exportData.workExperiences = workExperiences;
      exportData.skills = skills;
      exportData.languages = languages;
    }
  } else if (user.role === "EMPLOYER") {
    exportData.company = await getCompanyByOwnerId(user.id);
  }

  res.setHeader("Content-Disposition", 'attachment; filename="job-portal-data-export.json"');
  res.json(exportData);
});

accountRouter.delete("/", async (req, res) => {
  await deleteUser(req.user!.id);
  clearSessionCookie(res);
  res.status(204).end();
});
