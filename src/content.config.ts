import { z } from "astro/zod";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
const common = {
  title: z.string(),
  description: z.string(),
  tags: z.array(z.string()),
  draft: z.boolean().default(false),
};
export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/blog" }),
    schema: ({ image }) =>
      z.object({
        ...common,
        date: z.coerce.date(),
        updated: z.coerce.date().optional(),
        category: z.string(),
        cover: z.object({ src: image(), alt: z.string().min(1) }).optional(),
      }),
  }),
  projects: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/projects" }),
    schema: z.object({ ...common, order: z.number(), link: z.string() }),
  }),
};
