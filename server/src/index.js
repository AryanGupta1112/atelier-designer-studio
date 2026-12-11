import mongoose from "mongoose";
import { readConfig } from "./config.js";
import { createApp } from "./app.js";

const config = readConfig();
try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
  const server = createApp(config).listen(config.port, () =>
    console.log(`Atelier API listening on port ${config.port}`),
  );
  for (const signal of ["SIGINT", "SIGTERM"])
    process.on(signal, () => {
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
    });
} catch (error) {
  console.error(
    "Could not start Atelier. Check MONGODB_URI and that MongoDB is running.",
    error.message,
  );
  process.exit(1);
}
