import { getEntry } from 'astro:content';
import type { Lang, PageSlug } from '../i18n/ui';

/* ---------- Section types (mirror the schema in src/content.config.ts) ---------- */

export interface SectionBase {
  id: string;
  heading?: string;
  marginalia?: string;
  todo?: string;
}

export type Section =
  | (SectionBase & { kind: 'phases-mini'; heading: string; body: string })
  | (SectionBase & {
      kind: 'doors';
      items: { title: string; text: string; to: PageSlug; shape: 'page' | 'hand' | 'house' }[];
    })
  | (SectionBase & { kind: 'story'; heading: string; paragraphs: string[] })
  | (SectionBase & { kind: 'belief'; heading: string; quote: string; body: string })
  | (SectionBase & {
      kind: 'principles';
      heading: string;
      items: { title: string; text: string }[];
      closing: string;
    })
  | (SectionBase & { kind: 'bullets'; heading: string; items: string[] })
  | (SectionBase & { kind: 'prose'; heading?: string; body: string })
  | (SectionBase & { kind: 'hands'; heading: string; items: { lead: string; text: string }[] })
  | (SectionBase & { kind: 'openQuestions'; heading: string; items: string[] })
  | (SectionBase & {
      kind: 'model';
      name: string;
      meta?: string;
      body?: string;
      borrow?: string;
      different?: string;
      source?: string;
    })
  | (SectionBase & {
      kind: 'phases';
      items: { title: string; years: string; text: string; here?: boolean }[];
      guidingLine: string;
    })
  | (SectionBase & {
      kind: 'decisions';
      heading?: string;
      decided: { text: string; todo?: string }[];
      deciding: string[];
    })
  | (SectionBase & {
      kind: 'roles';
      heading?: string;
      items: { title: string; text: string; note?: string }[];
    })
  | (SectionBase & { kind: 'formHandoff'; heading?: string; body: string; form: 'membership' | 'place' })
  | (SectionBase & { kind: 'callout'; heading?: string; body: string })
  | (SectionBase & { kind: 'criteria'; heading: string; items: { text?: string; todo?: string }[] })
  | (SectionBase & {
      kind: 'notesPreview';
      heading: string;
      lead?: string;
      items: { tag: string; title: string; summary: string; toSection: string }[];
    })
  | (SectionBase & {
      kind: 'fieldNote';
      tag: string;
      title: string;
      lead: string;
      paragraphs: string[];
      linkLabel?: string;
      linkTo?: PageSlug;
    })
  | (SectionBase & {
      kind: 'people';
      heading?: string;
      items: {
        name: string;
        city?: string;
        cityTodo?: string;
        doing?: string;
        doingTodo?: string;
        todo?: string;
      }[];
    });

export interface PageData {
  page: PageSlug;
  lang: Lang;
  title: string;
  lede?: string;
  teamNote?: string;
  hero?: { wordmark: string; sub: string; line: string; promise: string };
  dream?: { belief: string; heading: string; future: string; gather: string; branches: string[] };
  sections: Section[];
}

export interface PageEntry {
  id: string;
  data: PageData;
}

/** Load one page's content for a language. Fails loudly if a file is missing. */
export async function getPage(lang: Lang, page: PageSlug): Promise<PageEntry> {
  const entry = await getEntry('pages', `${lang}/${page}`);
  if (!entry) throw new Error(`Missing content file for ${lang}/${page}`);
  return { id: entry.id, data: entry.data as unknown as PageData };
}

/** Load the other language's version of the same page (for glosses / parity in templates). */
export async function getOtherPage(lang: Lang, page: PageSlug): Promise<PageEntry | null> {
  const other: Lang = lang === 'en' ? 'bn' : 'en';
  const entry = await getEntry('pages', `${other}/${page}`);
  return entry ? { id: entry.id, data: entry.data as unknown as PageData } : null;
}

/** Phase list shared with the home page's RoadPhases mini. */
export async function getPhases(lang: Lang) {
  const roadmap = await getPage(lang, 'roadmap');
  const phasesSection = roadmap.data.sections.find((s) => s.kind === 'phases');
  if (!phasesSection || phasesSection.kind !== 'phases') {
    throw new Error(`roadmap.${lang} is missing its phases section`);
  }
  return phasesSection.items;
}

/** Applied-learning 3-step items shared with the home page's interactive switcher. */
export async function getHands(lang: Lang) {
  const school = await getPage(lang, 'the-school');
  const handsSection = school.data.sections.find((s) => s.kind === 'hands');
  if (!handsSection || handsSection.kind !== 'hands') {
    throw new Error(`the-school.${lang} is missing its hands section`);
  }
  return handsSection.items;
}

export function hasTodo(value: unknown): boolean {
  if (value == null) return false;
  if (typeof value === 'string') return value.includes('TODO(team)');
  if (Array.isArray(value)) return value.some((v) => hasTodo(v));
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).some(
      ([k, v]) => k === 'todo' || k === 'teamNote' || hasTodo(v),
    );
  }
  return false;
}

/** All TODO(team) markers on a page, for the dev banner and the build-time report. */
export function collectTodos(data: PageData): { where: string; text: string }[] {
  const found: { where: string; text: string }[] = [];
  const add = (where: string, text: string | undefined) => {
    if (!text) return;
    const clean = text.trim();
    if (!clean.includes('TODO(team)')) return;
    found.push({ where, text: clean });
  };
  add('page', data.teamNote);
  for (const s of data.sections) {
    add(`section:${s.id}`, (s as SectionBase).todo);
    if (s.kind === 'decisions') {
      s.decided.forEach((d, i) => add(`section:${s.id}[${i}]`, d.todo));
    }
    if (s.kind === 'criteria') {
      s.items.forEach((item, i) => add(`section:${s.id}[${i}]`, item.todo));
    }
    if (s.kind === 'people') {
      s.items.forEach((p, i) => {
        add(`section:${s.id}[${i}]`, p.cityTodo);
        add(`section:${s.id}[${i}]`, p.doingTodo);
        add(`section:${s.id}[${i}]`, p.todo);
      });
    }
  }
  return found;
}

function stripMarkdown(input: string): string {
  return input
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*?([^*]+)\*\*?/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Meta description made only from the page's own copy. */
export function metaDescription(data: PageData): string {
  let text = '';
  if (data.hero) text = data.hero.line;
  else if (data.lede) text = data.lede;
  else {
    for (const s of data.sections) {
      if (s.kind === 'belief') {
        text = s.body;
        break;
      }
      if (s.kind === 'prose') {
        text = s.body;
        break;
      }
      if (s.kind === 'bullets') {
        text = s.items.join(' ');
        break;
      }
      if (s.kind === 'phases') {
        text = s.guidingLine;
        break;
      }
      if (s.kind === 'criteria') {
        text = s.items
          .map((i) => i.text)
          .filter(Boolean)
          .join(' ');
        break;
      }
    }
  }
  return stripMarkdown(text || data.title).slice(0, 300);
}
