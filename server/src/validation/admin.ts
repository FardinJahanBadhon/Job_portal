import { z } from "zod";

export const rejectSchema = z.object({
  reason: z.string().trim().min(5, "Give a specific enough reason to help the other party fix it"),
});

export const resolveFraudReportSchema = z.object({
  status: z.enum(["RESOLVED", "DISMISSED"]),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2),
  parentId: z.string().nullable().optional(),
});

export const districtSchema = z.object({
  name: z.string().trim().min(2),
  division: z.string().trim().min(2),
});

export const JOB_REJECTION_REASONS = [
  "Vague or missing job description",
  "Suspected scam / asks for payment to apply",
  "Discriminatory or illegal requirements",
  "Duplicate of an existing listing",
  "Salary information inconsistent with role",
  "Company identity could not be verified",
  "Contains external contact info bypassing the platform",
];

export const COMPANY_REJECTION_REASONS = [
  "Document unreadable or incomplete",
  "Document does not match company name",
  "Trade license expired",
  "Suspected fraudulent registration",
];
