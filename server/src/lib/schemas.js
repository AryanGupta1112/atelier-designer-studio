import { z } from "zod";
export const idSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid record ID.");
export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.")
  .refine((value) => {
    const date = new Date(value + "T00:00:00Z");
    return (
      Number.isFinite(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, "Choose a real calendar date.");
export const clientSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    company: z.string().trim().max(100).default(""),
    email: z.union([z.email().max(254), z.literal("")]).default(""),
    notes: z.string().trim().max(2000).default(""),
  })
  .strict();
export const projectSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    client: idSchema,
    category: z.enum([
      "Brand identity",
      "Interior design",
      "Digital experience",
      "Art direction",
    ]),
    brief: z.string().trim().max(5000).default(""),
    status: z
      .enum(["Planning", "In progress", "In review", "Completed"])
      .default("Planning"),
    budget: z
      .number()
      .finite()
      .min(0)
      .max(100000000)
      .refine(
        (n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.00001,
        "Use up to two decimal places.",
      ),
    dueDate: dateSchema,
    cover: z.enum(["interior", "architecture", "studio"]).default("interior"),
  })
  .strict();
export const revisionSchema = z.number().int().min(0);
export const milestoneSchema = z
  .object({ title: z.string().trim().min(2).max(150), dueDate: dateSchema })
  .strict();
export const deliverableSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    url: z
      .url()
      .max(2000)
      .refine(
        (value) => ["https:", "http:"].includes(new URL(value).protocol),
        "Use an http or https link.",
      ),
  })
  .strict();
