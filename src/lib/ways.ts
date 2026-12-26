import { pagePath, ui, type Lang, type PageSlug } from '../i18n/ui';
import { getPage } from './content';

export interface Way {
  title: string;
  text: string;
  cta: string;
  href: string;
}

/** The two ways to help, in the order we need them. */
export function helpWays(lang: Lang): Way[] {
  const n = ui[lang].nextStep;
  return [
    { title: n.joinTitle, text: n.joinText, cta: n.joinCta, href: pagePath(lang, 'join') },
    { title: n.placeTitle, text: n.placeText, cta: n.placeCta, href: pagePath(lang, 'find-a-place') },
  ];
}

/** Where each page leads. Pages not listed end with the two ways to help. */
const NEXT: Partial<Record<PageSlug, PageSlug>> = {
  philosophy: 'the-school',
  'the-school': 'roadmap',
  'learning-from': 'notes',
  notes: 'roadmap',
  people: 'philosophy',
};

/** The foot of a page: the page to read next, in the words home uses for it, and how to join. */
export async function waysOn(lang: Lang, slug: PageSlug): Promise<Way[]> {
  const to = NEXT[slug];
  const help = helpWays(lang);
  if (!to) return help;
  const { sections } = (await getPage(lang, 'home')).data;
  const link = sections.flatMap((s) => (s.kind === 'links' ? s.items : [])).find((i) => i.to === to);
  const teaser = sections.find((s) => s.kind === 'teaser' && s.to === to);
  const name = ui[lang].pageNames[to];
  const text = link?.text ?? (teaser?.kind === 'teaser' ? teaser.short : '');
  return [{ title: name, text, cta: ui[lang].nextStep.readCta, href: pagePath(lang, to) }, help[0]!];
}
