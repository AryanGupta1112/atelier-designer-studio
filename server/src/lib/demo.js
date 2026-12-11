import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { Client } from "../models/Client.js";
import { Project } from "../models/Project.js";

const date = (days) => {
  const value = new Date();
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
export async function seedWorkspace(user) {
  const clients = await Client.insertMany([
    {
      owner: user._id,
      name: "Sofia Laurent",
      company: "Maison Laurent",
      email: "sofia@example.com",
      notes: "A considered collection of objects for everyday living.",
    },
    {
      owner: user._id,
      name: "Oliver Hayes",
      company: "The Still House",
      email: "oliver@example.com",
      notes: "A small hospitality studio with a slower point of view.",
    },
    {
      owner: user._id,
      name: "Maya Chen",
      company: "Form & Field",
      email: "maya@example.com",
      notes: "Independent architecture and landscape practice.",
    },
  ]);
  await Project.insertMany([
    {
      owner: user._id,
      client: clients[0]._id,
      name: "A quieter kind of luxury",
      category: "Brand identity",
      brief:
        "Create an identity for Maison Laurent that feels as considered as the objects it represents. A confident wordmark, a tactile packaging system, and a visual language that gives each piece room to breathe.\n\nThe direction: understated, enduring, unmistakably human.",
      status: "In progress",
      budget: 12500,
      dueDate: date(18),
      cover: "interior",
      milestones: [
        {
          title: "Discovery & creative direction",
          dueDate: date(-8),
          completed: true,
        },
        { title: "Identity exploration", dueDate: date(-2), completed: true },
        { title: "Present the brand system", dueDate: date(2) },
        { title: "Final artwork & handover", dueDate: date(18) },
      ],
    },
    {
      owner: user._id,
      client: clients[1]._id,
      name: "Room to slow down",
      category: "Interior design",
      brief:
        "A thoughtful interior concept for a six-room retreat. Develop a material palette, spatial direction and room-by-room moodboards that bring the landscape indoors.",
      status: "In review",
      budget: 24000,
      dueDate: date(9),
      cover: "architecture",
      milestones: [
        { title: "Site research", dueDate: date(-12), completed: true },
        { title: "Material palette", dueDate: date(-5), completed: true },
        { title: "Client concept review", dueDate: date(1) },
        { title: "Design specification", dueDate: date(9) },
      ],
    },
    {
      owner: user._id,
      client: clients[2]._id,
      name: "Built around possibility",
      category: "Digital experience",
      brief:
        "Design a portfolio experience that lets the practice’s projects speak first. Focus on generous imagery, accessible navigation and an easy path to starting a conversation.",
      status: "Planning",
      budget: 8500,
      dueDate: date(30),
      cover: "studio",
      milestones: [
        { title: "Content & site architecture", dueDate: date(5) },
        { title: "Design presentation", dueDate: date(14) },
        { title: "Developer handover", dueDate: date(30) },
      ],
    },
  ]);
}
export async function createDemoUser() {
  const suffix = randomBytes(12).toString("hex");
  const user = await User.create({
    name: "Alex Morgan",
    email: `demo-${suffix}@example.com`,
    passwordHash: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
    demo: true,
  });
  try {
    await seedWorkspace(user);
  } catch (error) {
    await Promise.all([
      Client.deleteMany({ owner: user._id }),
      Project.deleteMany({ owner: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);
    throw error;
  }
  return user;
}
