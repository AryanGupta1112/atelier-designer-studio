export function readConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  if (production && !env.MONGODB_URI)
    throw new Error("MONGODB_URI is required in production.");
  if (production && !env.APP_ORIGIN)
    throw new Error("APP_ORIGIN is required in production.");
  return {
    production,
    port: Number(env.PORT || 4000),
    mongoUri: env.MONGODB_URI || "mongodb://127.0.0.1:27017/atelier",
    origin: env.APP_ORIGIN || "http://localhost:5173",
  };
}
