import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { verifySessionToken } from "../lib/auth/jwt.js";
import {
  setSessionCookie,
  clearImpersonatorCookie,
  IMPERSONATOR_COOKIE,
} from "../lib/auth/cookies.js";

export const impersonationRouter = Router();

// Deliberately NOT role-gated: while impersonating, the active session's role is the
// target user's role, not ADMIN. Authorization instead comes from possessing a valid
// impersonator cookie, which only the admin-impersonate endpoint ever sets.
impersonationRouter.post("/stop", requireAuth, async (req, res) => {
  const adminToken = req.cookies?.[IMPERSONATOR_COOKIE];
  if (!adminToken) {
    res.status(400).json({ error: "Not currently impersonating anyone" });
    return;
  }
  const payload = await verifySessionToken(adminToken);
  if (!payload || payload.role !== "ADMIN") {
    clearImpersonatorCookie(res);
    res.status(400).json({ error: "Admin session expired" });
    return;
  }
  setSessionCookie(res, adminToken, false);
  clearImpersonatorCookie(res);
  res.json({ id: payload.sub, role: payload.role, email: payload.email });
});
