import { createHash, randomBytes } from "node:crypto";
import { Session } from "../models/Session.js";
import { AppError } from "../lib/errors.js";

export const hashToken = (token) =>
  createHash("sha256").update(token).digest("hex");
export const cookieName = "atelier_session";
export const cookieOptions = (production) => ({
  httpOnly: true,
  secure: production,
  sameSite: "lax",
  path: "/",
});

export async function createSession(user, res, production) {
  const token = randomBytes(32).toString("hex");
  const maxAge = 7 * 24 * 60 * 60 * 1000;
  await Session.create({
    user: user._id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + maxAge),
  });
  res.cookie(cookieName, token, { ...cookieOptions(production), maxAge });
}

export async function requireAuth(req, res, next) {
  const token = req.cookies[cookieName];
  if (!token || typeof token !== "string")
    throw new AppError(401, "Sign in to continue.");
  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).populate("user");
  if (!session?.user)
    throw new AppError(401, "Your session has expired. Please sign in again.");
  req.user = session.user;
  req.session = session;
  next();
}
