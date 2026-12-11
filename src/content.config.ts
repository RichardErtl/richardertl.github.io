import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articleTypes = ['engineering-note', 'case-study', 'research-article'] as const;

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
  schema: z
    .object({
      title: z.string().min(1),
      description: z.string().min(1),
      type: z.enum(articleTypes),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(true),
      publishedAt: z.date().optional(),
      updatedAt: z.date().optional(),
      order: z.number().int().optional(),
      coverImage: z.string().optional(),
    })
    .refine((article) => article.draft || article.publishedAt !== undefined, {
      message: 'A published article (draft: false) needs a publishedAt date.',
      path: ['publishedAt'],
    }),
});

const screenshot = z.object({
  src: z.string().startsWith('/'),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string().min(1),
    tagline: z.string().min(1),
    summary: z.string().min(1),
    status: z.enum(['private', 'open-source', 'product']),
    order: z.number().int(),
    technologies: z.array(z.string()),
    capabilities: z.array(z.string()),
    install: z.string().optional(),
    siteFigures: z.boolean().default(false),
    // One sentence shown between the title and the demo video.
    lede: z.string().optional(),
    links: z
      .object({
        github: z.url().optional(),
        npm: z.url().optional(),
        website: z.url().optional(),
      })
      .optional(),
    demo: z
      .object({
        video: z
          .object({
            src: z.string().startsWith('/'),
            poster: z.string().startsWith('/'),
            width: z.number().int().positive(),
            height: z.number().int().positive(),
            label: z.string().min(1),
            caption: z.string().optional(),
          })
          .optional(),
        // Short explanations shown under the video.
        points: z.array(z.object({ title: z.string().min(1), text: z.string().min(1) })).default([]),
        // The featured demo also plays on the home page and gets a link in Selected projects.
        featured: z.boolean().default(false),
        screenshots: z.array(screenshot).default([]),
      })
      .optional(),
    relatedArticles: z.array(reference('articles')).default([]),
    // Opt-in social preview image of its own, rendered at /social/project-<id>.png.
    social: z
      .object({
        kicker: z.string().min(1),
        subtitle: z.string().min(1),
        picture: z.string().startsWith('/'),
      })
      .optional(),
  }),
});

export const collections = { articles, projects };
