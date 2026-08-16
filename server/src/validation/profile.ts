import { z } from "zod";

const GENDER = ["MALE", "FEMALE", "OTHER"] as const;
const MARITAL_STATUS = ["SINGLE", "MARRIED", "OTHER"] as const;
const EDUCATION_LEVEL = ["SSC", "HSC", "DIPLOMA", "BACHELORS", "MASTERS", "PHD"] as const;
const PROFICIENCY = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"] as const;
const LANGUAGE_LEVEL = ["BASIC", "CONVERSATIONAL", "FLUENT", "NATIVE"] as const;
const EMPLOYMENT_TYPE = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "FREELANCE",
] as const;

const optionalString = z.string().trim().max(500).optional().or(z.literal("").transform(() => undefined));
const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

export const profileCoreSchema = z.object({
  fullName: z.string().trim().min(2),
  fatherName: optionalString.nullable(),
  motherName: optionalString.nullable(),
  dateOfBirth: dateString.nullable().optional(),
  gender: z.enum(GENDER).nullable().optional(),
  maritalStatus: z.enum(MARITAL_STATUS).nullable().optional(),
  nationality: optionalString.nullable(),
  religion: optionalString.nullable(),
  nidPassport: z.string().trim().max(64).optional(),
  alternatePhone: optionalString.nullable(),
  presentAddress: optionalString.nullable(),
  permanentAddress: optionalString.nullable(),
  districtId: z.string().nullable().optional(),
  headline: z.string().trim().max(200).nullable().optional(),
  careerObjective: z.string().trim().max(2000).nullable().optional(),
  expectedSalaryMin: z.number().int().min(0).nullable().optional(),
  expectedSalaryMax: z.number().int().min(0).nullable().optional(),
  salaryNegotiable: z.boolean().optional(),
  availability: optionalString.nullable(),
});

export const preferencesSchema = z.object({
  employmentTypes: z.array(z.enum(EMPLOYMENT_TYPE)),
  categoryIds: z.array(z.string()),
  districtIds: z.array(z.string()),
});

export const educationSchema = z.object({
  level: z.enum(EDUCATION_LEVEL),
  institution: z.string().trim().min(1),
  boardOrUniversity: optionalString.nullable(),
  groupName: optionalString.nullable(),
  result: optionalString.nullable(),
  scale: optionalString.nullable(),
  passingYear: z.number().int().min(1950).max(2100).nullable().optional(),
});

export const workExperienceSchema = z.object({
  company: z.string().trim().min(1),
  designation: z.string().trim().min(1),
  department: optionalString.nullable(),
  industry: optionalString.nullable(),
  employmentType: z.enum(EMPLOYMENT_TYPE).nullable().optional(),
  location: optionalString.nullable(),
  startDate: dateString,
  endDate: dateString.nullable().optional(),
  currentlyWorking: z.boolean(),
  responsibilities: z.string().trim().max(4000).nullable().optional(),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(100),
  proficiency: z.enum(PROFICIENCY),
  yearsOfExperience: z.number().int().min(0).max(60).nullable().optional(),
});

export const languageSchema = z.object({
  language: z.string().trim().min(1).max(100),
  reading: z.enum(LANGUAGE_LEVEL),
  writing: z.enum(LANGUAGE_LEVEL),
  speaking: z.enum(LANGUAGE_LEVEL),
  listening: z.enum(LANGUAGE_LEVEL),
});
