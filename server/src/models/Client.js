import mongoose from "mongoose";

export const Client = mongoose.model(
  "Client",
  new mongoose.Schema(
    {
      owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },
      name: { type: String, required: true, trim: true, maxlength: 100 },
      company: { type: String, trim: true, maxlength: 100, default: "" },
      email: { type: String, trim: true, maxlength: 254, default: "" },
      notes: { type: String, maxlength: 2000, default: "" },
    },
    { timestamps: true },
  ),
);
