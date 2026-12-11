import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { rateLimit } from "express-rate-limit";
import { User } from "../models/User.js";
import {
  createSession,
  requireAuth,
  cookieName,
  cookieOptions,
} from "../middleware/auth.js";
import { AppError, validate } from "../lib/errors.js";

const credentials = z.object({
  email: z.email("Enter a valid email address.").trim().toLowerCase().max(254),
  password: z
    .string()
    .min(10, "Use at least 10 characters.")
    .max(72, "Use no more than 72 characters.")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password must be no more than 72 bytes.",
    ),
});
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  demo: user.demo,
});

export function authRouter({ production }) {
  const router = Router();
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: { message: "Too many attempts. Please try again in 15 minutes." },
    },
  });
  router.post("/register", limiter, async (req, res) => {
    const data = validate(
      credentials.extend({ name: z.string().trim().min(2).max(80) }).strict(),
      req.body,
    );
    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash: await bcrypt.hash(data.password, 12),
    });
    await createSession(user, res, production);
    res.status(201).json({ user: publicUser(user) });
  });
  router.post("/login", limiter, async (req, res) => {
    const data = validate(credentials.strict(), req.body);
    const user = await User.findOne({ email: data.email }).select(
      "+passwordHash",
    );
    // Always perform a bcrypt comparison to avoid an obvious account-existence timing signal.
    const fallback =
      "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxfC3SJe5RhtsTnqrTBRGhG3V1K";
    const valid = await bcrypt.compare(
      data.password,
      user?.passwordHash || fallback,
    );
    if (!user || !valid)
      throw new AppError(401, "Email or password is incorrect.");
    await createSession(user, res, production);
    res.json({ user: publicUser(user) });
  });
  router.get("/me", requireAuth, (req, res) =>
    res.json({ user: publicUser(req.user) }),
  );
  router.post("/logout", requireAuth, async (req, res) => {
    await req.session.deleteOne();
    res.clearCookie(cookieName, cookieOptions(production));
    res.status(204).end();
  });
  return router;
}
