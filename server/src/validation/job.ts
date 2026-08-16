import { z } from "zod";

const EMPLOYMENT_TYPE = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "FREELANCE",
] as const;
const EDUCATION_LEVEL = ["SSC", "HSC", "DIPLOMA", "BACHELORS", "MASTERS", "PHD"] as const;
const GENDER = ["MALE", "FEMALE", "OTHER"] as const;
const SALARY_PERIOD = ["MONTHLY", "YEARLY"] as const;

const optionalString = z
  .string()
  .trim()
  .max(10000)
  .optional()
  .or(z.literal("").transform(() => undefined));

export const createJobSchema = z.object({
  title: z.string().trim().min(3),
  categoryId: z.string().min(1),
});

export const jobCoreSchema = z
  .object({
    title: z.string().trim().min(3),
    categoryId: z.string().min(1),
    employmentType: z.enum(EMPLOYMENT_TYPE),
    vacancyCount: z.number().int().min(1).nullable().optional(),
    experienceMinYears: z.number().int().min(0).max(50).nullable().optional(),
    experienceMaxYears: z.number().int().min(0).max(50).nullable().optional(),
    educationLevel: z.enum(EDUCATION_LEVEL).nullable().optional(),
    description: z.string().trim().max(10000),
    responsibilities: z.string().trim().max(10000),
    requirements: z.string().trim().max(10000),
    districtId: z.string().nullable().optional(),
    isRemote: z.boolean().optional(),
    salaryMin: z.number().int().min(0).nullable().optional(),
    salaryMax: z.number().int().min(0).nullable().optional(),
    salaryNegotiable: z.boolean().optional(),
    salaryPeriod: z.enum(SALARY_PERIOD).optional(),
    genderPreference: z.enum(GENDER).nullable().optional(),
    ageMin: z.number().int().min(16).max(80).nullable().optional(),
    ageMax: z.number().int().min(16).max(80).nullable().optional(),
    preferenceJustification: optionalString.nullable(),
    benefits: optionalString.nullable(),
    deadline: z.string().min(1),
  })
  .refine(
    (v) => !v.genderPreference || (v.preferenceJustification && v.preferenceJustification.length > 0),
    { message: "A justification is required when setting a gender preference", path: ["preferenceJustification"] },
  );
