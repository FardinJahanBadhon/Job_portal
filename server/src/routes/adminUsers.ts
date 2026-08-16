import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import {
  searchUsers,
  findUserById,
  setUserStatus,
  type UserStatusValue,
} from "../repositories/users.js";
import { writeAuditLog } from "../repositories/auditLog.js";
import { signSessionToken } from "../lib/auth/jwt.js";
import {
  setSessionCookie,
  setImpersonatorCookie,
  IMPERSONATOR_COOKIE,
  SESSION_COOKIE,
} from "../lib/auth/cookies.js";
import type { Role } from "../types.js";

export const adminUsersRouter = Router();

adminUsersRouter.use(requireAuth, requireRole("ADMIN"));

adminUsersRouter.get("/", async (req, res) => {
  const users = await searchUsers({
    q: (req.query.q as string) || undefined,
    role: (req.query.role as Role) || undefined,
    status: (req.query.status as UserStatusValue) || undefined,
  });
  res.json(
    users.map((u) => ({
      id: u.id,
      email: u.email,
      phone: u.phone,
      role: u.role,
      status: u.status,
      deactivatedAt: u.deactivated_at,
      createdAt: u.created_at,
    })),
  );
});

adminUsersRouter.post("/:id/suspend", async (req, res) => {
  const user = await findUserById(req.params.id as string);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  await setUserStatus(user.id, "SUSPENDED");
  await writeAuditLog(req.user!.id, "user.suspend", "User", user.id, user.email);
  res.json({ id: user.id, status: "SUSPENDED" });
});

adminUsersRouter.post("/:id/ban", async (req, res) => {
  const user = await findUserById(req.params.id as string);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  await setUserStatus(user.id, "BANNED");
  await writeAuditLog(req.user!.id, "user.ban", "User", user.id, user.email);
  res.json({ id: user.id, status: "BANNED" });
});

adminUsersRouter.post("/:id/reactivate", async (req, res) => {
  const user = await findUserById(req.params.id as string);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  await setUserStatus(user.id, "ACTIVE");
  await writeAuditLog(req.user!.id, "user.reactivate", "User", user.id, user.email);
  res.json({ id: user.id, status: "ACTIVE" });
});

adminUsersRouter.post("/:id/impersonate", async (req, res) => {
  if (req.cookies?.[IMPERSONATOR_COOKIE]) {
    res.status(409).json({ error: "Already impersonating a user. Return to admin first." });
    return;
  }

  const target = await findUserById(req.params.id as string);
  if (!target) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  if (target.id === req.user!.id) {
    res.status(400).json({ error: "You can't impersonate yourself" });
    return;
  }

  await writeAuditLog(req.user!.id, "user.impersonate", "User", target.id, target.email);

  const adminToken = req.cookies[SESSION_COOKIE];
  setImpersonatorCookie(res, adminToken);

  const targetToken = await signSessionToken(
    { sub: target.id, role: target.role, email: target.email },
    "1d",
  );
  setSessionCookie(res, targetToken, false);

  res.json({ id: target.id, role: target.role, email: target.email });
});
