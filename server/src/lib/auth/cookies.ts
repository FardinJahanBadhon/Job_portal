import type { Response } from "express";

export const SESSION_COOKIE = "session";
export const IMPERSONATOR_COOKIE = "impersonator_session";

const DAY_MS = 24 * 60 * 60 * 1000;

const BASE_OPTS = {
  httpOnly: true as const,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function setSessionCookie(
  res: Response,
  token: string,
  rememberMe: boolean,
) {
  res.cookie(SESSION_COOKIE, token, {
    ...BASE_OPTS,
    maxAge: rememberMe ? 30 * DAY_MS : 1 * DAY_MS,
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE, BASE_OPTS);
}

/** Stashes the admin's own session token while they impersonate another user. */
export function setImpersonatorCookie(res: Response, token: string) {
  res.cookie(IMPERSONATOR_COOKIE, token, { ...BASE_OPTS, maxAge: 1 * DAY_MS });
}

export function clearImpersonatorCookie(res: Response) {
  res.clearCookie(IMPERSONATOR_COOKIE, BASE_OPTS);
}
