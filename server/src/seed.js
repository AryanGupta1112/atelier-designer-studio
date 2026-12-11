import mongoose from "mongoose";
import { readConfig } from "./config.js";
import { User } from "./models/User.js";
import { Project } from "./models/Project.js";
import { Client } from "./models/Client.js";
import { seedWorkspace } from "./lib/demo.js";

// Explicit account selection prevents accidental changes to unrelated users.
if (!process.env.SEED_EMAIL)
  throw new Error("Set SEED_EMAIL to an existing account email.");
try {
  await mongoose.connect(readConfig().mongoUri);
  const user = await User.findOne({
    email: process.env.SEED_EMAIL.toLowerCase(),
  });
  if (!user) throw new Error("Register this account before seeding it.");
  if (
    (await Project.exists({ owner: user._id })) ||
    (await Client.exists({ owner: user._id }))
  )
    throw new Error("Only an empty workspace can be seeded.");
  await seedWorkspace(user);
  console.log("Added fictional sample clients and projects.");
} finally {
  await mongoose.disconnect();
}
