import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .max(2000)
  .optional()
  .or(z.literal("").transform(() => undefined));

export const companyCoreSchema = z.object({
  name: z.string().trim().min(2),
  industry: optionalString.nullable(),
  size: optionalString.nullable(),
  foundedYear: z.number().int().min(1800).max(2100).nullable().optional(),
  website: optionalString.nullable(),
  description: z.string().trim().max(5000).nullable().optional(),
  address: optionalString.nullable(),
  districtId: z.string().nullable().optional(),
});

export const VERIFICATION_DOC_TYPES = ["trade_license", "rjsc_certificate", "bin_tin"] as const;
