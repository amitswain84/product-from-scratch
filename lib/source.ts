import { llms, loader } from 'fumadocs-core/source';
import { docsRoute } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
  },
  meta: {
    schema: metaSchema,
  },
});

const courses = defineDocs({
  dir: 'content/courses',
  docs: {
    files: ['**/lesson.mdx'],
    schema: pageSchema.extend({
      id: z.string(),
      course_id: z.string(),
      chapter_id: z.string(),
      slug: z.string(),
      summary: z.string().optional(),
      estimated_minutes: z.number().optional(),
      difficulty: z.enum(['beginner', 'practitioner', 'staff']).optional(),
      concepts_introduced: z.array(z.string()).optional(),
      prerequisite_lesson_ids: z.array(z.string()).optional(),
      has_interactive_flow: z.boolean().optional(),
      has_quiz: z.boolean().optional(),
      has_artifact: z.boolean().optional(),
      role_tags: z.array(z.string()).optional(),
      tags: z.array(z.string()).optional(),
    }),
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: docsRoute,
});

export const coursesSource = loader(courses.toFumadocsSource(), {
  baseUrl: '/courses',
});

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});
