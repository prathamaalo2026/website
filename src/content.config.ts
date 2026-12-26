import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Page content lives one file per page per language in src/content/pages/{en,bn}/.
 * Every section has an `id` shared by the English and Bengali files, so the
 * parity script can compare structure and Jonaki's knowledge base can pair
 * chunks across languages (docs/chatbot-jonaki.md §4).
 *
 * Any field named `todo` (or any string containing "TODO(team)") marks
 * unconfirmed content. It is shown as a visible TODO(team) block in dev builds
 * only, and the knowledge-base builder skips that block entirely.
 */

const crit = z.object({ text: z.string().optional(), todo: z.string().optional() });

const sectionSchema = z.discriminatedUnion('kind', [
  z.object({
    id: z.string(),
    kind: z.literal('phases-mini'),
    heading: z.string(),
    body: z.string(),
    marginalia: z.string().optional(),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('doors'),
    heading: z.string().optional(),
    items: z.array(
      z.object({
        title: z.string(),
        text: z.string(),
        to: z.enum(['philosophy', 'join', 'find-a-place']),
        shape: z.enum(['page', 'hand', 'house']),
      }),
    ),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('story'),
    heading: z.string(),
    paragraphs: z.array(z.string()),
    marginalia: z.string().optional(),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('belief'),
    heading: z.string(),
    quote: z.string(),
    body: z.string(),
    marginalia: z.string().optional(),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('principles'),
    heading: z.string(),
    items: z.array(z.object({ title: z.string(), text: z.string() })),
    closing: z.string(),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('bullets'),
    heading: z.string(),
    items: z.array(z.string()),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('prose'),
    heading: z.string().optional(),
    body: z.string(),
    marginalia: z.string().optional(),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('hands'),
    heading: z.string(),
    items: z.array(z.object({ lead: z.string(), text: z.string() })),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('openQuestions'),
    heading: z.string(),
    items: z.array(z.string()),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('model'),
    name: z.string(),
    meta: z.string().optional(),
    body: z.string().optional(),
    borrow: z.string().optional(),
    different: z.string().optional(),
    source: z.string().optional(),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('phases'),
    items: z.array(
      z.object({
        title: z.string(),
        years: z.string(),
        text: z.string(),
        here: z.boolean().optional(),
      }),
    ),
    guidingLine: z.string(),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('decisions'),
    heading: z.string().optional(),
    decided: z.array(z.object({ text: z.string(), todo: z.string().optional() })),
    deciding: z.array(z.string()),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('roles'),
    heading: z.string().optional(),
    items: z.array(z.object({ title: z.string(), text: z.string(), note: z.string().optional() })),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('formHandoff'),
    heading: z.string().optional(),
    body: z.string(),
    todo: z.string().optional(),
    form: z.enum(['membership', 'place']),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('callout'),
    heading: z.string().optional(),
    body: z.string(),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('criteria'),
    heading: z.string(),
    items: z.array(crit),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('notesPreview'),
    heading: z.string(),
    lead: z.string().optional(),
    items: z.array(
      z.object({
        tag: z.string(),
        title: z.string(),
        summary: z.string(),
        toSection: z.string(),
      }),
    ),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('fieldNote'),
    tag: z.string(),
    title: z.string(),
    lead: z.string(),
    paragraphs: z.array(z.string()),
    linkLabel: z.string().optional(),
    linkTo: z.enum(['philosophy', 'the-school', 'learning-from', 'roadmap', 'join', 'find-a-place']).optional(),
    marginalia: z.string().optional(),
    todo: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('people'),
    heading: z.string().optional(),
    todo: z.string().optional(),
    items: z.array(
      z.object({
        name: z.string(),
        city: z.string().optional(),
        cityTodo: z.string().optional(),
        doing: z.string().optional(),
        doingTodo: z.string().optional(),
        todo: z.string().optional(),
      }),
    ),
  }),
]);

const pages = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/pages' }),
  schema: z.object({
    page: z.enum([
      'home',
      'philosophy',
      'the-school',
      'learning-from',
      'roadmap',
      'notes',
      'join',
      'find-a-place',
      'people',
      'contact',
      'privacy',
    ]),
    lang: z.enum(['en', 'bn']),
    title: z.string(),
    lede: z.string().optional(),
    teamNote: z.string().optional(),
    hero: z
      .object({
        wordmark: z.string(),
        sub: z.string(),
        line: z.string(),
        promise: z.string(),
      })
      .optional(),
    /** Home page only: the dream, in sentences lifted from the philosophy page. */
    dream: z
      .object({
        belief: z.string(),
        heading: z.string(),
        future: z.string(),
        gather: z.string(),
        branches: z.array(z.string()).length(5),
      })
      .optional(),
    sections: z.array(sectionSchema),
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/faq' }),
  schema: z.object({
    todo: z.string().optional(),
    items: z.array(
      z.object({
        id: z.string(),
        q_en: z.string(),
        q_bn: z.string(),
        ask: z.array(z.string()),
        a_en: z.string(),
        a_bn: z.string(),
        page: z.string(),
        next: z.array(z.string()).max(3),
      }),
    ),
  }),
});

export const collections = { pages, faq };
