/**
 * Jonaki's knowledge base access (docs/chatbot-jonaki.md §4).
 *
 * src/generated/kb.json is built at deploy time by scripts/build-kb.mjs, which
 * skips every block containing TODO(team). It is imported statically so the
 * Vercel function bundle includes it.
 *
 * When the whole KB for a language fits in the ~6,000-token budget (measured
 * at build time, stats.mode === 'all'), every chunk in the question's language
 * is sent — simpler and more reliable than retrieval. Otherwise MiniSearch
 * (BM25) picks the top 6 chunks in the question's language and adds their
 * paired chunks in the other language, plus the fixed core facts.
 */
import MiniSearch from 'minisearch';
import kbJson from '../../generated/kb.json';

export interface KbChunk {
  id: string;
  lang: 'en' | 'bn';
  title: string;
  url: string;
  text: string;
}

interface KbData {
  builtAt: string;
  hash: string;
  chunks: KbChunk[];
  coreFacts: Record<'en' | 'bn', KbChunk>;
  stats: {
    tokens: Record<string, number>;
    chunkCount: Record<string, number>;
    mode: 'all' | 'retrieve';
    tokenLimitForAll: number;
    faqIncluded: boolean;
  };
}

const kb = kbJson as unknown as KbData;

export const KB_HASH: string = kb.hash;
export const KB_MODE: 'all' | 'retrieve' = kb.stats.mode;
export const KB_STATS = kb.stats;

const RETRIEVE_TOP = 6;

const searchers: Partial<Record<'en' | 'bn', MiniSearch<KbChunk>>> = {};

function getSearcher(lang: 'en' | 'bn'): MiniSearch<KbChunk> {
  const existing = searchers[lang];
  if (existing) return existing;
  const searcher = new MiniSearch<KbChunk>({
    fields: ['title', 'text'],
    storeFields: ['id'],
    idField: 'id',
    searchOptions: {
      boost: { title: 1.5 },
      prefix: true,
      fuzzy: 0.2,
    },
  });
  searcher.addAll(kb.chunks.filter((c) => c.lang === lang));
  searchers[lang] = searcher;
  return searcher;
}

export interface RetrievedKnowledge {
  coreChunk: KbChunk;
  chunks: KbChunk[];
  mode: 'all' | 'retrieve';
}

export function getKnowledgeFor(question: string, lang: 'en' | 'bn'): RetrievedKnowledge {
  const coreChunk = kb.coreFacts[lang];
  if (KB_MODE === 'all') {
    return {
      coreChunk,
      chunks: kb.chunks.filter((c) => c.lang === lang),
      mode: 'all',
    };
  }

  // Retrieval mode: MiniSearch BM25 top 6 in the question's language, then add
  // their paired chunks in the other language.
  const own = kb.chunks.filter((c) => c.lang === lang);
  const ownIds = new Set(own.map((c) => c.id));
  let hits: { id: string }[] = [];
  try {
    hits = getSearcher(lang).search(question) as unknown as { id: string }[];
    hits = hits.slice(0, RETRIEVE_TOP);
  } catch {
    hits = [];
  }
  const ids = hits.map((h) => String(h.id)).filter((id) => ownIds.has(id)).slice(0, RETRIEVE_TOP);
  // If the query matched nothing (for example a very short romanised question),
  // fall back to the overview chunks so the model still has the basics.
  if (ids.length === 0) {
    for (const c of own) {
      if (c.id.endsWith('/overview')) ids.push(c.id);
      if (ids.length >= RETRIEVE_TOP) break;
    }
  }
  const otherLang: 'en' | 'bn' = lang === 'en' ? 'bn' : 'en';
  const chosen: KbChunk[] = [];
  for (const id of ids) {
    const mine = kb.chunks.find((c) => c.lang === lang && c.id === id);
    if (mine) chosen.push(mine);
    const paired = kb.chunks.find((c) => c.lang === otherLang && c.id === id);
    if (paired) chosen.push(paired);
  }
  return { coreChunk, chunks: chosen, mode: 'retrieve' };
}

/** Find a chunk by id, preferring the given language. */
export function findChunk(id: string, lang?: 'en' | 'bn'): KbChunk | undefined {
  if (id === 'core-facts') return kb.coreFacts[lang ?? 'en'];
  if (lang) {
    const exact = kb.chunks.find((c) => c.id === id && c.lang === lang);
    if (exact) return exact;
  }
  return kb.chunks.find((c) => c.id === id);
}

/** All chunk ids known to the KB (both languages) — used by tests and sources. */
export function allChunkIds(): string[] {
  return Array.from(new Set<string>(['core-facts', ...kb.chunks.map((c) => c.id)]));
}
