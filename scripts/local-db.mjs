import { MongoMemoryServer } from "mongodb-memory-server";
import { mkdir } from "node:fs/promises";
import path from "node:path";

// This launches a real mongod process with persistent WiredTiger storage, not a mock.
const dbPath = path.resolve(".local/mongo");
await mkdir(dbPath, { recursive: true });
const mongo = await MongoMemoryServer.create({
  instance: {
    port: 27017,
    dbPath,
    storageEngine: "wiredTiger",
    dbName: "atelier",
    ip: "127.0.0.1",
  },
});
console.log(`Local MongoDB running at ${mongo.getUri("atelier")}`);
console.log("Data is stored in .local/mongo. Keep this terminal open.");
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, async () => {
    await mongo.stop();
    process.exit(0);
  });
