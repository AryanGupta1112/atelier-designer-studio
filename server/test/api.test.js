import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { access, copyFile, mkdir } from "node:fs/promises";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../src/app.js";
import { User } from "../src/models/User.js";
import { Session } from "../src/models/Session.js";
import { Project } from "../src/models/Project.js";
import { Client } from "../src/models/Client.js";

let mongo, app, alice, bob, client, project;
const password = "ThoughtfulStudio!42";
const projectRoot = path.resolve(import.meta.dirname, "../..");
const testBinary = path.join(projectRoot, ".local/mongodb-binaries/mongod.exe");
let systemBinary;
try {
  await access(testBinary);
  systemBinary = testBinary;
} catch {
  await mkdir(path.dirname(testBinary), { recursive: true });
  const cachedBinary = path.resolve(
    "node_modules/.cache/mongodb-memory-server/mongod-x64-win32-8.3.16.exe",
  );
  try {
    await copyFile(path.join(projectRoot, cachedBinary), testBinary);
    systemBinary = testBinary;
  } catch {
    // Other platforms use mongodb-memory-server's normal binary download.
  }
}
before(async () => {
  mongo = await MongoMemoryServer.create({
    ...(systemBinary && { binary: { systemBinary } }),
  });
  await mongoose.connect(mongo.getUri());
  await Promise.all([
    User.init(),
    Session.init(),
    Project.init(),
    Client.init(),
  ]);
  app = createApp({ production: false, origin: "http://localhost:5173" });
  alice = request.agent(app);
  bob = request.agent(app);
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

test("health reflects a real MongoDB connection", async () => {
  const res = await request(app).get("/api/health").expect(200);
  assert.equal(res.body.database, "connected");
});
test("anonymous access is rejected", async () => {
  await request(app).get("/api/projects").expect(401);
});
test("registration validates fields and stores a hash, never a plaintext password", async () => {
  await alice
    .post("/api/auth/register")
    .send({ name: "A", email: "bad", password: "short" })
    .expect(400);
  const res = await alice
    .post("/api/auth/register")
    .send({ name: "Alice Studio", email: "alice@example.com", password })
    .expect(201);
  assert.equal(res.body.user.name, "Alice Studio");
  assert.ok(res.headers["set-cookie"][0].includes("HttpOnly"));
  assert.ok(res.headers["set-cookie"][0].includes("SameSite=Lax"));
  const stored = await User.findOne({ email: "alice@example.com" }).select(
    "+passwordHash",
  );
  assert.notEqual(stored.passwordHash, password);
  assert.match(stored.passwordHash, /^\$2/);
  assert.equal(res.body.user.passwordHash, undefined);
  await bob
    .post("/api/auth/register")
    .send({ name: "Bob Studio", email: "bob@example.com", password })
    .expect(201);
});
test("duplicate registration and invalid sign-in return useful errors", async () => {
  await request(app)
    .post("/api/auth/register")
    .send({ name: "Again", email: "alice@example.com", password })
    .expect(409);
  await request(app)
    .post("/api/auth/login")
    .send({ email: "alice@example.com", password: "incorrect-password" })
    .expect(401);
  const res = await alice.get("/api/auth/me").expect(200);
  assert.equal(res.body.user.email, "alice@example.com");
});
test("cross-origin writes and non-JSON writes are rejected", async () => {
  await alice
    .post("/api/clients")
    .set("Origin", "https://attacker.example")
    .send({ name: "Intruder" })
    .expect(403);
  await alice
    .post("/api/clients")
    .type("form")
    .send({ name: "Intruder" })
    .expect(415);
});
test("clients can be created and edited and cannot inject ownership", async () => {
  await alice
    .post("/api/clients")
    .send({ name: "Maison", owner: "012345678901234567890123" })
    .expect(400);
  const res = await alice
    .post("/api/clients")
    .send({
      name: "Sofia Laurent",
      company: "Maison",
      email: "sofia@example.com",
      notes: "Brand identity",
    })
    .expect(201);
  client = res.body.client;
  await alice
    .patch(`/api/clients/${client._id}`)
    .send({
      name: "Sofia Laurent",
      company: "Maison Laurent",
      email: "sofia@example.com",
      notes: "Updated",
    })
    .expect(200);
  assert.equal((await Client.findById(client._id)).company, "Maison Laurent");
});
test("projects validate budget, date, client ownership, and persist correctly", async () => {
  const body = {
    name: "Quiet luxury",
    client: client._id,
    category: "Brand identity",
    brief: "A considered identity.",
    budget: 12500,
    dueDate: "2027-03-12",
    cover: "interior",
  };
  await alice
    .post("/api/projects")
    .send({ ...body, budget: -1 })
    .expect(400);
  await alice
    .post("/api/projects")
    .send({ ...body, dueDate: "2027-02-30" })
    .expect(400);
  await alice
    .post("/api/projects")
    .send({ ...body, budget: 1.234 })
    .expect(400);
  await bob.post("/api/projects").send(body).expect(400);
  const res = await alice.post("/api/projects").send(body).expect(201);
  project = res.body.project;
  assert.equal(project.client.company, "Maison Laurent");
  assert.equal((await Project.findById(project._id)).budget, 12500);
});
test("every project and client read/write is isolated to its owner", async () => {
  assert.deepEqual((await bob.get("/api/projects")).body.projects, []);
  assert.deepEqual((await bob.get("/api/clients")).body.clients, []);
  await bob.get(`/api/projects/${project._id}`).expect(404);
  await bob
    .patch(`/api/projects/${project._id}`)
    .send({ revision: project.__v, name: "Hijacked" })
    .expect(404);
  await bob
    .post(`/api/projects/${project._id}/milestones`)
    .send({ revision: project.__v, title: "Hijacked", dueDate: "2027-03-01" })
    .expect(404);
  await bob
    .patch(`/api/clients/${client._id}`)
    .send({ name: "Hijacked" })
    .expect(404);
  await alice.get("/api/projects/not-an-id").expect(400);
});
test("milestones can be added, completed and removed with stale-write protection", async () => {
  let res = await alice
    .post(`/api/projects/${project._id}/milestones`)
    .send({
      revision: project.__v,
      title: "Present direction",
      dueDate: "2027-03-01",
    })
    .expect(200);
  const oldRevision = project.__v;
  project = res.body.project;
  const milestone = project.milestones[0];
  await alice
    .patch(`/api/projects/${project._id}`)
    .send({ revision: oldRevision, name: "Stale write" })
    .expect(409);
  res = await alice
    .patch(`/api/projects/${project._id}/milestones/${milestone._id}`)
    .send({ revision: project.__v, completed: true })
    .expect(200);
  project = res.body.project;
  assert.equal(
    (await Project.findById(project._id)).milestones[0].completed,
    true,
  );
  res = await alice
    .delete(`/api/projects/${project._id}/milestones/${milestone._id}`)
    .send({ revision: project.__v })
    .expect(200);
  project = res.body.project;
  assert.equal(project.milestones.length, 0);
});
test("delivery links reject dangerous protocols and support creation/removal", async () => {
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "mailto:hello@example.com",
    "ftp://example.com/file",
    "file:///private/document",
  ]) {
    await alice
      .post(`/api/projects/${project._id}/deliverables`)
      .send({ revision: project.__v, title: "Unsafe", url })
      .expect(400);
  }
  let res = await alice
    .post(`/api/projects/${project._id}/deliverables`)
    .send({
      revision: project.__v,
      title: "Brand guidelines",
      url: "https://example.com/brand",
    })
    .expect(200);
  project = res.body.project;
  assert.equal(project.deliverables[0].url, "https://example.com/brand");
  res = await alice
    .delete(
      `/api/projects/${project._id}/deliverables/${project.deliverables[0]._id}`,
    )
    .send({ revision: project.__v })
    .expect(200);
  project = res.body.project;
  assert.equal(project.deliverables.length, 0);
});
test("archive and restore preserve project data", async () => {
  let res = await alice
    .patch(`/api/projects/${project._id}`)
    .send({ revision: project.__v, archived: true })
    .expect(200);
  project = res.body.project;
  assert.equal((await alice.get("/api/projects")).body.projects.length, 0);
  assert.equal(
    (await alice.get("/api/projects?archived=true")).body.projects.length,
    1,
  );
  res = await alice
    .patch(`/api/projects/${project._id}`)
    .send({ revision: project.__v, archived: false, status: "Completed" })
    .expect(200);
  project = res.body.project;
  assert.equal(
    (await alice.get("/api/projects")).body.projects[0].status,
    "Completed",
  );
});
test("demo workspace seeds fictional data in an independent account", async () => {
  const demo = request.agent(app);
  const res = await demo.post("/api/auth/demo").send({}).expect(201);
  assert.equal(res.body.user.demo, true);
  assert.equal((await demo.get("/api/projects")).body.projects.length, 3);
  assert.equal((await demo.get("/api/clients")).body.clients.length, 3);
  await demo.get(`/api/projects/${project._id}`).expect(404);
});
test("logout revokes the server session; sign-in restores persisted work", async () => {
  await alice.post("/api/auth/logout").send({}).expect(204);
  await alice.get("/api/auth/me").expect(401);
  await alice
    .post("/api/auth/login")
    .send({ email: "alice@example.com", password })
    .expect(200);
  assert.equal(
    (await alice.get("/api/projects")).body.projects[0].name,
    "Quiet luxury",
  );
});
test("expired sessions are rejected before the TTL cleanup runs", async () => {
  const user = await User.findOne({ email: "alice@example.com" });
  await Session.updateMany({ user: user._id }, { expiresAt: new Date(0) });
  await alice.get("/api/projects").expect(401);
});
