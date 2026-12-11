import mongoose from "mongoose";

const milestone = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 150 },
  dueDate: { type: String, required: true },
  completed: { type: Boolean, default: false },
});
const deliverable = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 150 },
    url: { type: String, required: true, maxlength: 2000 },
  },
  { timestamps: true },
);

const schema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    name: { type: String, required: true, maxlength: 120 },
    category: {
      type: String,
      enum: [
        "Brand identity",
        "Interior design",
        "Digital experience",
        "Art direction",
      ],
      required: true,
    },
    brief: { type: String, maxlength: 5000, default: "" },
    status: {
      type: String,
      enum: ["Planning", "In progress", "In review", "Completed"],
      default: "Planning",
    },
    budget: { type: Number, min: 0, max: 100000000, default: 0 },
    dueDate: { type: String, required: true },
    cover: {
      type: String,
      enum: ["interior", "architecture", "studio"],
      default: "interior",
    },
    archived: { type: Boolean, default: false },
    milestones: { type: [milestone], default: [] },
    deliverables: { type: [deliverable], default: [] },
  },
  { timestamps: true, optimisticConcurrency: true },
);
schema.index({ owner: 1, archived: 1, updatedAt: -1 });
export const Project = mongoose.model("Project", schema);
