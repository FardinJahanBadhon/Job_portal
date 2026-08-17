import { z } from "zod";

export const applySchema = z.object({
  coverLetter: z.string().trim().max(5000).optional(),
});

export const reportJobSchema = z.object({
  reason: z.string().trim().min(10, "Please describe the issue in a bit more detail").max(2000),
});

export const applicationStatusSchema = z.object({
  status: z.enum(["SHORTLISTED", "MAYBE", "REJECTED"]),
});

const csvList = z
  .string()
  .optional()
  .transform((v) => (v ? v.split(",").filter(Boolean) : undefined));

export const jobSearchQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  categoryId: csvList,
  districtId: z.string().optional(),
  remote: z.coerce.boolean().optional(),
  employmentType: csvList.pipe(
    z.array(z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "FREELANCE"])).optional(),
  ),
  experienceYears: z.coerce.number().int().min(0).max(50).optional(),
  educationLevel: csvList.pipe(
    z.array(z.enum(["SSC", "HSC", "DIPLOMA", "BACHELORS", "MASTERS", "PHD"])).optional(),
  ),
  salaryMin: z.coerce.number().int().min(0).optional(),
  salaryMax: z.coerce.number().int().min(0).optional(),
  postedWithin: z.enum(["24h", "3d", "7d", "30d"]).optional(),
  deadlineWithin: z.enum(["24h", "3d", "7d", "30d"]).optional(),
  sort: z.enum(["relevance", "newest", "deadline", "salary"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
