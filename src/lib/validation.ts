import { z } from "zod";

export const categories = ["Science", "Technology", "Culture", "History", "Nature", "Ideas"] as const;
const title = z.string().trim().min(1, "A title is required.").max(120);
const sourceUrl = z
  .string()
  .trim()
  .max(2048)
  .url()
  .refine((value) => /^https?:\/\//i.test(value), "Source links must use http or https.")
  .nullable();
const coordinate = z.number().finite().min(-100000).max(100000);
export const createMapSchema = z
  .object({
    title,
    description: z.string().trim().max(2000).default(""),
    category: z.enum(categories).default("Ideas"),
  })
  .strict();
export const patchMapSchema = z
  .object({
    title: title.optional(),
    description: z.string().trim().max(2000).optional(),
    category: z.enum(categories).optional(),
    isPublic: z.boolean().optional(),
  })
  .strict()
  .refine((v) => Object.keys(v).length > 0, "Provide a field to update.");
export const createNodeSchema = z
  .object({
    parentId: z.string().min(1).max(100),
    title,
    description: z.string().trim().max(3000).default(""),
    sourceUrl: sourceUrl.optional().default(null),
    x: coordinate.optional(),
    y: coordinate.optional(),
  })
  .strict();
export const patchNodeSchema = z
  .object({
    title: title.optional(),
    description: z.string().trim().max(3000).optional(),
    sourceUrl: sourceUrl.optional(),
    x: coordinate.optional(),
    y: coordinate.optional(),
  })
  .strict()
  .refine((v) => Object.keys(v).length > 0, "Provide a field to update.");
export type CreateMapInput = z.infer<typeof createMapSchema>;
export type PatchMapInput = z.infer<typeof patchMapSchema>;
export type CreateNodeInput = z.infer<typeof createNodeSchema>;
export type PatchNodeInput = z.infer<typeof patchNodeSchema>;
