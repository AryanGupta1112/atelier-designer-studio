import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { authRouter } from "./routes/auth.js";
import { workspaceRouter } from "./routes/workspace.js";
import { errorHandler, AppError } from "./lib/errors.js";
import { createDemoUser } from "./lib/demo.js";
import { createSession } from "./middleware/auth.js";
import { readConfig } from "./config.js";

export function createApp(config = readConfig()) {
  const app = express();
  app.disable("x-powered-by");
  if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "img-src": ["'self'", "data:"],
          "upgrade-insecure-requests": config.production ? [] : null,
        },
      },
      strictTransportSecurity: config.production ? undefined : false,
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      if (req.headers.origin && req.headers.origin !== config.origin)
        throw new AppError(403, "This origin is not allowed.");
      if (!req.is("application/json"))
        throw new AppError(415, "Send requests as application/json.");
    }
    next();
  });
  app.get("/api/health", (req, res) =>
    res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({
      status: mongoose.connection.readyState === 1 ? "ok" : "unavailable",
      database:
        mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    }),
  );
  app.use(
    "/api",
    rateLimit({
      windowMs: 60 * 1000,
      limit: 180,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: {
        error: { message: "Too many requests. Please wait a minute." },
      },
    }),
  );
  app.post(
    "/api/auth/demo",
    rateLimit({
      windowMs: 60 * 60 * 1000,
      limit: 12,
      message: {
        error: {
          message: "Demo limit reached. Create an account or try again later.",
        },
      },
    }),
    async (req, res) => {
      const user = await createDemoUser();
      await createSession(user, res, config.production);
      res.status(201).json({
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          demo: true,
        },
      });
    },
  );
  app.use("/api/auth", authRouter(config));
  app.use("/api", workspaceRouter);
  app.use("/api", (req, res) =>
    res.status(404).json({ error: { message: "API endpoint not found." } }),
  );
  const dist = fileURLToPath(new URL("../../client/dist", import.meta.url));
  if (config.production || process.env.SERVE_CLIENT === "true") {
    app.use(express.static(dist));
    app.get("/{*path}", (req, res) =>
      res.sendFile(path.join(dist, "index.html")),
    );
  }
  app.use(errorHandler);
  return app;
}
