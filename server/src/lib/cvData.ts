import { getSeekerProfileByUserId } from "../repositories/seekerProfiles.js";
import { listEducations } from "../repositories/educations.js";
import { listWorkExperiences } from "../repositories/workExperiences.js";
import { listSkills } from "../repositories/skills.js";
import { listLanguages } from "../repositories/languages.js";
import { findUserById } from "../repositories/users.js";
import type { CvData } from "./pdf/generateCv.js";

export async function buildCvData(userId: string): Promise<CvData | null> {
  const [profile, user] = await Promise.all([
    getSeekerProfileByUserId(userId),
    findUserById(userId),
  ]);
  if (!profile || !user) return null;

  const [educations, workExperiences, skills, languages] = await Promise.all([
    listEducations(profile.id),
    listWorkExperiences(profile.id),
    listSkills(profile.id),
    listLanguages(profile.id),
  ]);

  return {
    fullName: profile.full_name,
    headline: profile.headline,
    careerObjective: profile.career_objective,
    email: user.email,
    phone: user.phone,
    presentAddress: profile.present_address,
    expectedSalaryMin: profile.expected_salary_min,
    expectedSalaryMax: profile.expected_salary_max,
    salaryNegotiable: Boolean(profile.salary_negotiable),
    educations: educations.map((e) => ({
      level: e.level,
      institution: e.institution,
      boardOrUniversity: e.board_or_university,
      result: e.result,
      passingYear: e.passing_year,
    })),
    workExperiences: workExperiences.map((e) => ({
      company: e.company,
      designation: e.designation,
      startDate: e.start_date,
      endDate: e.end_date,
      currentlyWorking: Boolean(e.currently_working),
      responsibilities: e.responsibilities,
    })),
    skills: skills.map((s) => ({
      name: s.name,
      proficiency: s.proficiency,
      yearsOfExperience: s.years_of_experience,
    })),
    languages: languages.map((l) => ({
      language: l.language,
      reading: l.reading,
      writing: l.writing,
      speaking: l.speaking,
      listening: l.listening,
    })),
  };
}
