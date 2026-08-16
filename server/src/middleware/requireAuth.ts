import type { NextFunction, Request, Response } from "express";
import { SESSION_COOKIE } from "../lib/auth/cookies.js";
import { verifySessionToken } from "../lib/auth/jwt.js";
import { findUserById } from "../repositories/users.js";
import type { Role } from "../types.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: { id: string; role: Role; email: string };
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const payload = await verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: "Session expired or invalid" });
    return;
  }

  // JWTs are stateless, so a suspend/ban wouldn't take effect until the token
  // expires unless we check current status here too.
  const user = await findUserById(payload.sub);
  if (!user || user.status !== "ACTIVE") {
    res.status(403).json({ error: "This account is not active" });
    return;
  }

  req.user = { id: payload.sub, role: payload.role, email: payload.email };
  next();
}

/** Attaches req.user if a valid session cookie is present, but never rejects the request. */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) {
    const payload = await verifySessionToken(token);
    if (payload) {
      req.user = { id: payload.sub, role: payload.role, email: payload.email };
    }
  }
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Not authorized for this action" });
      return;
    }
    next();
  };
}
