import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "../validation/auth.js";
import { hashPassword, verifyPassword } from "../lib/auth/password.js";
import { signResetToken, signSessionToken, verifyResetToken } from "../lib/auth/jwt.js";
import { clearSessionCookie, setSessionCookie, IMPERSONATOR_COOKIE } from "../lib/auth/cookies.js";
import {
  createUser,
  findUserByEmail,
  findUserByEmailOrPhone,
  findUserById,
  reactivateUser,
  updateUserPassword,
} from "../repositories/users.js";
import { createSeekerProfile, getSeekerProfileByUserId } from "../repositories/seekerProfiles.js";
import { createCompany, getCompanyByOwnerId } from "../repositories/companies.js";
import { requireAuth } from "../middleware/requireAuth.js";

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again later." },
});

authRouter.post("/register", authLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const input = parsed.data;

  const existing = await findUserByEmail(input.email);
  if (existing) {
    res.status(409).json({ error: "An account with this email already exists" });
    return;
  }

  const passwordHash = await hashPassword(input.password);
  const user = await createUser({
    email: input.email,
    phone: input.phone,
    passwordHash,
    role: input.role,
  });

  if (input.role === "SEEKER") {
    await createSeekerProfile({ userId: user.id, fullName: input.fullName });
  } else {
    await createCompany({ ownerId: user.id, name: input.companyName });
  }

  const token = await signSessionToken(
    { sub: user.id, role: user.role, email: user.email },
    "1d",
  );
  setSessionCookie(res, token, false);

  res.status(201).json({ id: user.id, email: user.email, role: user.role });
});

authRouter.post("/login", authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }
  const { identifier, password, rememberMe } = parsed.data;

  const user = await findUserByEmailOrPhone(identifier);
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  if (user.status !== "ACTIVE") {
    res.status(403).json({ error: "This account is not active" });
    return;
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  if (user.deactivated_at) {
    await reactivateUser(user.id);
  }

  const token = await signSessionToken(
    { sub: user.id, role: user.role, email: user.email },
    rememberMe ? "30d" : "1d",
  );
  setSessionCookie(res, token, rememberMe);

  res.json({ id: user.id, email: user.email, role: user.role });
});

authRouter.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.status(204).end();
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await findUserById(req.user!.id);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  let name: string | null = null;
  if (user.role === "SEEKER") {
    const profile = await getSeekerProfileByUserId(user.id);
    name = profile?.full_name ?? null;
  } else if (user.role === "EMPLOYER") {
    const company = await getCompanyByOwnerId(user.id);
    name = company?.name ?? null;
  }

  res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
    name,
    impersonating: Boolean(req.cookies?.[IMPERSONATOR_COOKIE]),
  });
});

authRouter.post("/forgot-password", authLimiter, async (req, res) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const user = await findUserByEmail(parsed.data.email);
  if (user) {
    const token = await signResetToken(user.id);
    const resetUrl = `${process.env.CLIENT_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;
    // Dev stub: no email service configured yet — log the link instead.
    console.log(`[password reset] ${user.email} -> ${resetUrl}`);
  }

  // Always respond the same way so we don't leak which emails are registered.
  res.json({ message: "If that email is registered, a reset link has been sent." });
});

authRouter.post("/reset-password", authLimiter, async (req, res) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const userId = await verifyResetToken(parsed.data.token);
  if (!userId) {
    res.status(400).json({ error: "This reset link is invalid or has expired" });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await updateUserPassword(userId, passwordHash);
  res.json({ message: "Password updated. You can now log in." });
});

authRouter.post("/change-password", requireAuth, async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const user = await findUserById(req.user!.id);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const valid = await verifyPassword(parsed.data.currentPassword, user.password_hash);
  if (!valid) {
    res.status(401).json({ error: "Current password is incorrect" });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await updateUserPassword(user.id, passwordHash);
  res.json({ message: "Password changed successfully." });
});
