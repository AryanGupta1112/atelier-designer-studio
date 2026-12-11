import { spawn } from "node:child_process";
import { access, chmod, copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import net from "node:net";
import { MongoBinary } from "mongodb-memory-server";

const dbPath = path.resolve(".local/mongo");
const executable = process.platform === "win32" ? "mongod.exe" : "mongod";
const windowsCacheBinary = path.resolve(
  "node_modules/.cache/mongodb-memory-server/mongod-x64-win32-8.3.16.exe",
);
const localBinary = path.resolve(`.local/mongodb-binaries/${executable}`);
await mkdir(dbPath, { recursive: true });
await mkdir(path.dirname(localBinary), { recursive: true });

async function canConnect() {
  return new Promise((resolve) => {
    const socket = net.connect({ host: "127.0.0.1", port: 27017 });
    socket.setTimeout(500);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

if (await canConnect()) {
  console.error(
    "Port 27017 is already in use. Use the existing MongoDB server or stop it before starting Atelier MongoDB.",
  );
  process.exit(1);
}

try {
  await access(localBinary);
} catch {
  try {
    const cachedBinary =
      process.platform === "win32"
        ? windowsCacheBinary
        : await MongoBinary.getPath();
    await access(cachedBinary);
    await copyFile(cachedBinary, localBinary);
    if (process.platform !== "win32") await chmod(localBinary, 0o755);
  } catch {
    console.error(
      "MongoDB executable is not installed yet. Run npm install first, then retry.",
    );
    process.exit(1);
  }
}

const mongod = spawn(
  localBinary,
  [
    "--dbpath",
    dbPath,
    "--port",
    "27017",
    "--bind_ip",
    "127.0.0.1",
    "--storageEngine",
    "wiredTiger",
    "--quiet",
  ],
  { stdio: "ignore", windowsHide: true },
);

let stopped = false;
for (let attempt = 0; attempt < 60; attempt++) {
  if (stopped) process.exit(1);
  if (await canConnect()) break;
  if (mongod.exitCode !== null) {
    console.error(
      `MongoDB exited with code ${mongod.exitCode}. Check the .local/mongo database directory.`,
    );
    process.exit(1);
  }
  await delay(500);
}
if (!(await canConnect())) {
  mongod.kill();
  console.error(
    "MongoDB did not start listening on port 27017 within 30 seconds.",
  );
  process.exit(1);
}

console.log("Local MongoDB running at mongodb://127.0.0.1:27017/atelier");
console.log(`Database files: ${dbPath}. Keep this terminal open.`);
async function stop() {
  if (stopped) return;
  stopped = true;
  mongod.kill();
  await new Promise((resolve) => mongod.once("exit", resolve));
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
