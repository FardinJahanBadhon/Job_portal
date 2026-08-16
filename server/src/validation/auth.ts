import { z } from "zod";

const emailSchema = z.string().trim().toLowerCase().email();
const passwordSchema = z.string().min(8, "Password must be at least 8 characters");

export const registerSchema = z.discriminatedUnion("role", [
  z.object({
    role: z.literal("SEEKER"),
    email: emailSchema,
    phone: z.string().trim().min(6).optional(),
    password: passwordSchema,
    fullName: z.string().trim().min(2, "Full name is required"),
  }),
  z.object({
    role: z.literal("EMPLOYER"),
    email: emailSchema,
    phone: z.string().trim().min(6).optional(),
    password: passwordSchema,
    companyName: z.string().trim().min(2, "Company name is required"),
  }),
]);

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your email or phone number"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: passwordSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema,
});
