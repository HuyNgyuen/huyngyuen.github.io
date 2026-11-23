import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      kind: z.enum(["project", "game", "coursework"]),
      tech: z.array(z.string()).min(1),
      repo: z.url(),
      demo: z.url().optional(),
      cover: image().optional(),
      featured: z.boolean().default(false),
      order: z.number(),
      period: z.string().optional(),
      team: z.string().optional(),
    }),
});

// Test-only: NOTES_FIXTURES=1 adds tests/fixtures/notes so e2e tests can exercise a published post.
const notePatterns = ["src/content/notes/**/*.{md,mdx}"];
if (process.env.NOTES_FIXTURES === "1") notePatterns.push("tests/fixtures/notes/**/*.md");

const noteSchema = z.object({
  title: z.string(),
  description: z.string(),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  lang: z.enum(["en", "vi"]).default("en"),
  draft: z.boolean().default(false),
});

const notes = defineCollection({
  loader: glob({
    base: ".",
    pattern: notePatterns,
    generateId: ({ entry }) => entry.split("/").pop()!.replace(/\.mdx?$/, ""),
  }),
  schema: noteSchema,
});

export const collections = { projects, notes };
