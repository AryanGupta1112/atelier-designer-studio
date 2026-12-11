import { Router } from "express";
import { z } from "zod";
import { Client } from "../models/Client.js";
import { Project } from "../models/Project.js";
import { requireAuth } from "../middleware/auth.js";
import { AppError, validate } from "../lib/errors.js";
import {
  clientSchema,
  projectSchema,
  milestoneSchema,
  deliverableSchema,
  idSchema,
  revisionSchema,
} from "../lib/schemas.js";

export const workspaceRouter = Router();
workspaceRouter.use(requireAuth);
const owned = (req) => ({
  _id: validate(idSchema, req.params.id),
  owner: req.user._id,
});
const notFound = () => new AppError(404, "This record could not be found.");
async function saveProject(project, res) {
  try {
    await project.save();
  } catch (error) {
    if (error.name === "VersionError")
      throw new AppError(
        409,
        "This project changed in another window. Refresh and try again.",
      );
    throw error;
  }
  await project.populate("client");
  res.json({ project });
}
async function loadProject(req, revision) {
  const project = await Project.findOne(owned(req));
  if (!project) throw notFound();
  if (project.__v !== revision)
    throw new AppError(
      409,
      "This project changed in another window. Refresh and try again.",
    );
  return project;
}

workspaceRouter.get("/clients", async (req, res) => {
  res.json({
    clients: await Client.find({ owner: req.user._id })
      .sort({ name: 1 })
      .lean(),
  });
});
workspaceRouter.post("/clients", async (req, res) => {
  const data = validate(clientSchema, req.body);
  res
    .status(201)
    .json({ client: await Client.create({ ...data, owner: req.user._id }) });
});
workspaceRouter.patch("/clients/:id", async (req, res) => {
  const data = validate(clientSchema, req.body);
  const client = await Client.findOneAndUpdate(
    owned(req),
    { $set: data },
    { returnDocument: "after", runValidators: true },
  );
  if (!client) throw notFound();
  res.json({ client });
});
workspaceRouter.get("/projects", async (req, res) => {
  const query = validate(
    z.object({ archived: z.enum(["true", "false"]).optional() }).strict(),
    req.query,
  );
  res.json({
    projects: await Project.find({
      owner: req.user._id,
      archived: query.archived === "true",
    })
      .populate("client")
      .sort({ updatedAt: -1 })
      .lean(),
  });
});
workspaceRouter.post("/projects", async (req, res) => {
  const data = validate(projectSchema, req.body);
  if (!(await Client.exists({ _id: data.client, owner: req.user._id })))
    throw new AppError(400, "Choose a client from your workspace.");
  const project = await Project.create({ ...data, owner: req.user._id });
  await project.populate("client");
  res.status(201).json({ project });
});
workspaceRouter.get("/projects/:id", async (req, res) => {
  const project = await Project.findOne(owned(req)).populate("client");
  if (!project) throw notFound();
  res.json({ project });
});
workspaceRouter.patch("/projects/:id", async (req, res) => {
  const { revision, ...data } = validate(
    projectSchema
      .partial()
      .extend({ archived: z.boolean().optional(), revision: revisionSchema })
      .strict(),
    req.body,
  );
  const project = await loadProject(req, revision);
  if (
    data.client &&
    !(await Client.exists({ _id: data.client, owner: req.user._id }))
  )
    throw new AppError(400, "Choose a client from your workspace.");
  Object.assign(project, data);
  await saveProject(project, res);
});
workspaceRouter.post("/projects/:id/milestones", async (req, res) => {
  const { revision, ...data } = validate(
    milestoneSchema.extend({ revision: revisionSchema }),
    req.body,
  );
  const project = await loadProject(req, revision);
  if (project.milestones.length >= 100)
    throw new AppError(400, "A project can have up to 100 milestones.");
  project.milestones.push(data);
  await saveProject(project, res);
});
workspaceRouter.patch("/projects/:id/milestones/:itemId", async (req, res) => {
  const { revision, completed } = validate(
    z.object({ revision: revisionSchema, completed: z.boolean() }).strict(),
    req.body,
  );
  const project = await loadProject(req, revision);
  const item = project.milestones.id(validate(idSchema, req.params.itemId));
  if (!item) throw notFound();
  item.completed = completed;
  await saveProject(project, res);
});
workspaceRouter.post("/projects/:id/deliverables", async (req, res) => {
  const { revision, ...data } = validate(
    deliverableSchema.extend({ revision: revisionSchema }),
    req.body,
  );
  const project = await loadProject(req, revision);
  if (project.deliverables.length >= 100)
    throw new AppError(400, "A project can have up to 100 delivery links.");
  project.deliverables.push(data);
  await saveProject(project, res);
});
for (const kind of ["milestones", "deliverables"]) {
  workspaceRouter.delete(`/projects/:id/${kind}/:itemId`, async (req, res) => {
    const { revision } = validate(
      z.object({ revision: revisionSchema }).strict(),
      req.body,
    );
    const project = await loadProject(req, revision);
    const item = project[kind].id(validate(idSchema, req.params.itemId));
    if (!item) throw notFound();
    item.deleteOne();
    await saveProject(project, res);
  });
}
