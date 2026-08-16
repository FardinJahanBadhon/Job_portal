import type { SeekerProfileRow } from "../types.js";

export type CompletenessInput = {
  profile: SeekerProfileRow;
  educationCount: number;
  experienceCount: number;
  skillCount: number;
  languageCount: number;
  preferredEmploymentTypeCount: number;
  preferredCategoryCount: number;
  preferredDistrictCount: number;
};

type Section = {
  label: string;
  done: boolean;
};

export function calculateCompleteness(input: CompletenessInput): {
  percentage: number;
  missingSections: string[];
} {
  const p = input.profile;

  const sections: Section[] = [
    {
      label: "Personal details (date of birth, gender, marital status, nationality)",
      done: Boolean(p.date_of_birth && p.gender && p.marital_status && p.nationality),
    },
    {
      label: "Contact & address",
      done: Boolean(p.present_address && p.district_id),
    },
    { label: "Profile photo", done: Boolean(p.photo_url) },
    {
      label: "Career objective / headline",
      done: Boolean(p.headline && p.career_objective),
    },
    { label: "Education", done: input.educationCount > 0 },
    { label: "Work experience", done: input.experienceCount > 0 },
    { label: "Skills", done: input.skillCount > 0 },
    { label: "Language proficiency", done: input.languageCount > 0 },
    {
      label: "Expected salary",
      done: Boolean(p.expected_salary_min || p.expected_salary_max),
    },
    {
      label: "Job preferences (categories, districts, employment types)",
      done:
        input.preferredEmploymentTypeCount > 0 ||
        input.preferredCategoryCount > 0 ||
        input.preferredDistrictCount > 0,
    },
  ];

  const doneCount = sections.filter((s) => s.done).length;
  const percentage = Math.round((doneCount / sections.length) * 100);
  const missingSections = sections.filter((s) => !s.done).map((s) => s.label);

  return { percentage, missingSections };
}
