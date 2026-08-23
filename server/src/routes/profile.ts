import { Router } from "express";
import multer from "multer";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import {
  getSeekerProfileByUserId,
  updateSeekerProfileCore,
  setNidPassport,
  setProfilePhoto,
  setProfileCv,
  setProfileCompleteness,
  getPreferredEmploymentTypes,
  setPreferredEmploymentTypes,
  getPreferredCategoryIds,
  setPreferredCategories,
  getPreferredDistrictIds,
  setPreferredDistricts,
} from "../repositories/seekerProfiles.js";
import {
  listEducations,
  createEducation,
  updateEducation,
  deleteEducation,
} from "../repositories/educations.js";
import {
  listWorkExperiences,
  createWorkExperience,
  updateWorkExperience,
  deleteWorkExperience,
} from "../repositories/workExperiences.js";
import { listSkills, createSkill, updateSkill, deleteSkill } from "../repositories/skills.js";
import {
  listLanguages,
  createLanguage,
  updateLanguage,
  deleteLanguage,
} from "../repositories/languages.js";
import {
  profileCoreSchema,
  preferencesSchema,
  educationSchema,
  workExperienceSchema,
  skillSchema,
  languageSchema,
} from "../validation/profile.js";
import { calculateCompleteness } from "../lib/profileCompleteness.js";
import { decryptField, encryptField, maskId } from "../lib/crypto/encryption.js";
import { storage } from "../lib/storage/index.js";
import { generateCvPdf } from "../lib/pdf/generateCv.js";
import { buildCvData } from "../lib/cvData.js";
import type { Request, Response } from "express";

export const profileRouter = Router();

profileRouter.use(requireAuth, requireRole("SEEKER"));

const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      cb(new Error("Only JPEG, PNG, or WebP images are allowed"));
      return;
    }
    cb(null, true);
  },
});

const uploadCv = multer({
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      cb(new Error("Only PDF files are allowed, so it can be viewed in the browser"));
      return;
    }
    cb(null, true);
  },
});

async function getOwnProfile(req: Request, res: Response) {
  const profile = await getSeekerProfileByUserId(req.user!.id);
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return null;
  }
  return profile;
}

async function buildFullProfile(userId: string) {
  const profile = await getSeekerProfileByUserId(userId);
  if (!profile) return null;

  const [
    educations,
    experiences,
    skills,
    languages,
    employmentTypes,
    categoryIds,
    districtIds,
  ] = await Promise.all([
    listEducations(profile.id),
    listWorkExperiences(profile.id),
    listSkills(profile.id),
    listLanguages(profile.id),
    getPreferredEmploymentTypes(profile.id),
    getPreferredCategoryIds(profile.id),
    getPreferredDistrictIds(profile.id),
  ]);

  const { percentage, missingSections } = calculateCompleteness({
    profile,
    educationCount: educations.length,
    experienceCount: experiences.length,
    skillCount: skills.length,
    languageCount: languages.length,
    preferredEmploymentTypeCount: employmentTypes.length,
    preferredCategoryCount: categoryIds.length,
    preferredDistrictCount: districtIds.length,
  });

  if (percentage !== profile.profile_completeness) {
    await setProfileCompleteness(profile.id, percentage);
  }

  return {
    id: profile.id,
    fullName: profile.full_name,
    fatherName: profile.father_name,
    motherName: profile.mother_name,
    dateOfBirth: profile.date_of_birth,
    gender: profile.gender,
    maritalStatus: profile.marital_status,
    nationality: profile.nationality,
    religion: profile.religion,
    hasNidPassport: Boolean(profile.nid_passport_encrypted),
    nidPassportMasked: profile.nid_passport_encrypted
      ? maskId(decryptField(profile.nid_passport_encrypted))
      : null,
    alternatePhone: profile.alternate_phone,
    presentAddress: profile.present_address,
    permanentAddress: profile.permanent_address,
    districtId: profile.district_id,
    photoUrl: profile.photo_url,
    cvUrl: profile.cv_url,
    cvOriginalName: profile.cv_original_name,
    headline: profile.headline,
    careerObjective: profile.career_objective,
    expectedSalaryMin: profile.expected_salary_min,
    expectedSalaryMax: profile.expected_salary_max,
    salaryNegotiable: Boolean(profile.salary_negotiable),
    availability: profile.availability,
    profileCompleteness: percentage,
    missingSections,
    preferredEmploymentTypes: employmentTypes,
    preferredCategoryIds: categoryIds,
    preferredDistrictIds: districtIds,
    educations: educations.map((e) => ({
      id: e.id,
      level: e.level,
      institution: e.institution,
      boardOrUniversity: e.board_or_university,
      groupName: e.group_name,
      result: e.result,
      scale: e.scale,
      passingYear: e.passing_year,
    })),
    workExperiences: experiences.map((e) => ({
      id: e.id,
      company: e.company,
      designation: e.designation,
      department: e.department,
      industry: e.industry,
      employmentType: e.employment_type,
      location: e.location,
      startDate: e.start_date,
      endDate: e.end_date,
      currentlyWorking: Boolean(e.currently_working),
      responsibilities: e.responsibilities,
    })),
    skills: skills.map((s) => ({
      id: s.id,
      name: s.name,
      proficiency: s.proficiency,
      yearsOfExperience: s.years_of_experience,
    })),
    languages: languages.map((l) => ({
      id: l.id,
      language: l.language,
      reading: l.reading,
      writing: l.writing,
      speaking: l.speaking,
      listening: l.listening,
    })),
  };
}

profileRouter.get("/", async (req, res) => {
  const full = await buildFullProfile(req.user!.id);
  if (!full) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }
  res.json(full);
});

profileRouter.put("/", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;

  const parsed = profileCoreSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  await updateSeekerProfileCore(profile.id, parsed.data);

  if (parsed.data.nidPassport !== undefined) {
    await setNidPassport(
      profile.id,
      parsed.data.nidPassport === "" ? null : encryptField(parsed.data.nidPassport),
    );
  }

  res.json(await buildFullProfile(req.user!.id));
});

profileRouter.put("/preferences", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;

  const parsed = preferencesSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  await Promise.all([
    setPreferredEmploymentTypes(profile.id, parsed.data.employmentTypes),
    setPreferredCategories(profile.id, parsed.data.categoryIds),
    setPreferredDistricts(profile.id, parsed.data.districtIds),
  ]);

  res.json(await buildFullProfile(req.user!.id));
});

profileRouter.post("/photo", upload.single("photo"), async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;

  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  const url = await storage.save(req.file.buffer, req.file.originalname, "photos");
  await setProfilePhoto(profile.id, url);

  res.json(await buildFullProfile(req.user!.id));
});

profileRouter.post("/cv-upload", uploadCv.single("cv"), async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;

  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  const url = await storage.save(req.file.buffer, req.file.originalname, "cvs");
  await setProfileCv(profile.id, url, req.file.originalname);

  res.json(await buildFullProfile(req.user!.id));
});

profileRouter.get("/cv", async (req, res) => {
  const cvData = await buildCvData(req.user!.id);
  if (!cvData) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  const pdf = await generateCvPdf(cvData);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${cvData.fullName.replace(/[^a-z0-9]+/gi, "-")}-cv.pdf"`,
  );
  res.send(pdf);
});

// ---------- Educations ----------

profileRouter.post("/educations", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const parsed = educationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  await createEducation(profile.id, parsed.data);
  res.status(201).json(await buildFullProfile(req.user!.id));
});

profileRouter.put("/educations/:id", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const parsed = educationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const ok = await updateEducation(req.params.id, profile.id, parsed.data);
  if (!ok) {
    res.status(404).json({ error: "Education entry not found" });
    return;
  }
  res.json(await buildFullProfile(req.user!.id));
});

profileRouter.delete("/educations/:id", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const ok = await deleteEducation(req.params.id, profile.id);
  if (!ok) {
    res.status(404).json({ error: "Education entry not found" });
    return;
  }
  res.json(await buildFullProfile(req.user!.id));
});

// ---------- Work experiences ----------

profileRouter.post("/experiences", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const parsed = workExperienceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  await createWorkExperience(profile.id, parsed.data);
  res.status(201).json(await buildFullProfile(req.user!.id));
});

profileRouter.put("/experiences/:id", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const parsed = workExperienceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const ok = await updateWorkExperience(req.params.id, profile.id, parsed.data);
  if (!ok) {
    res.status(404).json({ error: "Work experience entry not found" });
    return;
  }
  res.json(await buildFullProfile(req.user!.id));
});

profileRouter.delete("/experiences/:id", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const ok = await deleteWorkExperience(req.params.id, profile.id);
  if (!ok) {
    res.status(404).json({ error: "Work experience entry not found" });
    return;
  }
  res.json(await buildFullProfile(req.user!.id));
});

// ---------- Skills ----------

profileRouter.post("/skills", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const parsed = skillSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  await createSkill(profile.id, parsed.data);
  res.status(201).json(await buildFullProfile(req.user!.id));
});

profileRouter.put("/skills/:id", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const parsed = skillSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const ok = await updateSkill(req.params.id, profile.id, parsed.data);
  if (!ok) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }
  res.json(await buildFullProfile(req.user!.id));
});

profileRouter.delete("/skills/:id", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const ok = await deleteSkill(req.params.id, profile.id);
  if (!ok) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }
  res.json(await buildFullProfile(req.user!.id));
});

// ---------- Languages ----------

profileRouter.post("/languages", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const parsed = languageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  await createLanguage(profile.id, parsed.data);
  res.status(201).json(await buildFullProfile(req.user!.id));
});

profileRouter.put("/languages/:id", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const parsed = languageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const ok = await updateLanguage(req.params.id, profile.id, parsed.data);
  if (!ok) {
    res.status(404).json({ error: "Language entry not found" });
    return;
  }
  res.json(await buildFullProfile(req.user!.id));
});

profileRouter.delete("/languages/:id", async (req, res) => {
  const profile = await getOwnProfile(req, res);
  if (!profile) return;
  const ok = await deleteLanguage(req.params.id, profile.id);
  if (!ok) {
    res.status(404).json({ error: "Language entry not found" });
    return;
  }
  res.json(await buildFullProfile(req.user!.id));
});
