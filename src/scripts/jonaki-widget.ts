/**
 * Jonaki widget (docs/chatbot-jonaki.md §7). Plain TypeScript, no framework,
 * loaded lazily by the loader script in Jonaki.astro.
 *
 * - Messages are rendered with textContent only (never innerHTML).
 * - History is kept in memory for the panel's lifetime only; assistant turns
 *   carry the server's HMAC signature so forged history is rejected server-side.
 * - No conversation text is written to storage or logged.
 */
interface JonakiConfig {
  lang: 'en' | 'bn';
  replies: {
    tooLong: string;
    networkError: string;
    thinking: string;
    from: string;
    you: string;
    assistantName: string;
    next: string;
    retry: string;
  };
}

interface Source {
  id: string;
  title: string;
  url: string;
}

interface ApiResponse {
  status: string;
  reply: string;
  citations: string[];
  sources?: Source[];
  next?: string[];
  reply_lang?: string;
  signature?: string;
}

interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
  signature?: string;
}

export interface JonakiApi {
  open(): void;
  close(): void;
  ask(question: string): void;
}

const instances = new WeakMap<HTMLElement, JonakiApi>();
const MAX_CHARS = 600;

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function formatNumber(value: number, lang: 'en' | 'bn'): string {
  const s = String(value);
  if (lang !== 'bn') return s;
  return s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

function parseConfig(root: HTMLElement): JonakiConfig {
  const fallback: JonakiConfig = {
    lang: 'en',
    replies: {
      tooLong: 'Please keep your message under 600 characters.',
      networkError: "Jonaki couldn't answer just now. Please try again in a little while.",
      thinking: 'Jonaki is thinking…',
      from: 'Read more',
      you: 'You',
      assistantName: 'Jonaki',
      next: 'Ask next',
      retry: 'Try again',
    },
  };
  try {
    const raw = root.dataset.jonakiConfig;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<JonakiConfig>;
    return {
      lang: parsed.lang === 'bn' ? 'bn' : 'en',
      replies: { ...fallback.replies, ...(parsed.replies ?? {}) },
    };
  } catch {
    return fallback;
  }
}

export function initJonaki(root: HTMLElement): JonakiApi {
  const existing = instances.get(root);
  if (existing) return existing;

  const config = parseConfig(root);
  const panel = root.querySelector<HTMLElement>('[data-jonaki-panel]');
  const launcher = root.querySelector<HTMLButtonElement>('[data-jonaki-launcher]');
  const closeBtn = root.querySelector<HTMLButtonElement>('[data-jonaki-close]');
  const log = root.querySelector<HTMLElement>('[data-jonaki-log]');
  const suggestions = root.querySelector<HTMLElement>('[data-jonaki-suggestions]');
  const form = root.querySelector<HTMLFormElement>('[data-jonaki-form]');
  const input = root.querySelector<HTMLTextAreaElement>('[data-jonaki-input]');
  const counter = root.querySelector<HTMLElement>('[data-jonaki-counter]');
  const sendBtn = root.querySelector<HTMLButtonElement>('[data-jonaki-send]');
  const errorEl = root.querySelector<HTMLElement>('[data-jonaki-error]');
  const thinkingTemplate = root.querySelector<HTMLTemplateElement>('template[data-jonaki-thinking-template]');

  if (!panel || !launcher || !log || !form || !input || !sendBtn) {
    // Markup is incomplete — keep the launcher inert instead of throwing.
    const noop: JonakiApi = { open() {}, close() {}, ask() {} };
    instances.set(root, noop);
    return noop;
  }

  const history: HistoryTurn[] = [];
  let busy = false;
  let isOpen = false;

  const updateCounter = () => {
    const len = input.value.length;
    if (counter) {
      counter.textContent = `${formatNumber(len, config.lang)}/${formatNumber(MAX_CHARS, config.lang)}`;
      counter.classList.toggle('is-over', len > MAX_CHARS);
      // The count only matters near the limit.
      counter.hidden = len < MAX_CHARS - 150;
    }
    if (len <= MAX_CHARS && errorEl && !errorEl.hidden && errorEl.dataset.kind === 'too-long') {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
  };

  const showError = (message: string | null, kind = '') => {
    if (!errorEl) return;
    if (!message) {
      errorEl.hidden = true;
      errorEl.textContent = '';
      errorEl.dataset.kind = '';
      return;
    }
    errorEl.textContent = message;
    errorEl.dataset.kind = kind;
    errorEl.hidden = false;
  };

  const scrollToEnd = () => {
    log.scrollTop = log.scrollHeight;
  };

  /** Show a new answer from its first line, not its last. */
  const scrollToRow = (row: HTMLElement) => {
    const asked = row.previousElementSibling as HTMLElement | null;
    log.scrollTop = (asked ?? row).offsetTop - log.offsetTop;
  };

  const makeChip = (label: string, onClick: () => void): HTMLButtonElement => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'jonaki__chip';
    chip.textContent = label;
    chip.addEventListener('click', onClick);
    return chip;
  };

  /** Follow-up questions belong to the latest answer only. */
  const clearNext = () => log.querySelectorAll('.jonaki__next').forEach((el) => el.remove());

  const appendNext = (row: HTMLElement, questions: string[]) => {
    if (questions.length === 0) return;
    const wrap = document.createElement('div');
    wrap.className = 'jonaki__next';
    const label = document.createElement('p');
    label.className = 'jonaki__suggest-label';
    label.textContent = config.replies.next;
    const chips = document.createElement('div');
    chips.className = 'jonaki__chips';
    questions.forEach((q) => chips.append(makeChip(q, () => void send(q))));
    wrap.append(label, chips);
    row.append(wrap);
  };

  const makeWho = (label: string): HTMLParagraphElement => {
    const who = document.createElement('p');
    who.className = 'jonaki__who';
    who.textContent = label;
    return who;
  };

  const appendMessage = (
    role: 'user' | 'assistant' | 'notice',
    text: string,
    sources?: Source[],
  ): HTMLElement => {
    const row = document.createElement('div');
    row.className = `jonaki__msg jonaki__msg--${role}`;
    if (role !== 'notice') {
      row.append(makeWho(role === 'user' ? config.replies.you : config.replies.assistantName));
    }
    const body = document.createElement('p');
    body.className = 'jonaki__text';
    // Plain text only: newlines stay visible through CSS white-space: pre-line.
    body.textContent = text;
    row.append(body);

    if (sources && sources.length > 0) {
      const p = document.createElement('p');
      p.className = 'jonaki__sources';
      const label = document.createElement('span');
      label.textContent = config.replies.from;
      p.append(label);
      const seen = new Set<string>();
      sources.forEach((source) => {
        if (source.id === 'core-facts' || seen.has(source.title)) return;
        seen.add(source.title);
        const a = document.createElement('a');
        const href = typeof source.url === 'string' ? source.url : '';
        a.href = href.startsWith('/') ? href : '#';
        a.textContent = source.title || source.id;
        p.append(a);
      });
      if (seen.size > 0) row.append(p);
    }

    log.append(row);
    scrollToEnd();
    return row;
  };

  const appendThinking = (): HTMLElement => {
    let row: HTMLElement | null = null;
    if (thinkingTemplate) {
      const node = thinkingTemplate.content.firstElementChild;
      if (node) row = node.cloneNode(true) as HTMLElement;
    }
    if (!row) {
      row = document.createElement('div');
      row.className = 'jonaki__msg jonaki__msg--thinking';
      const text = document.createElement('p');
      text.className = 'jonaki__text';
      text.textContent = config.replies.thinking;
      row.append(text);
    }
    row.setAttribute('data-jonaki-thinking', '');
    log.append(row);
    scrollToEnd();
    return row;
  };

  const setBusy = (value: boolean) => {
    busy = value;
    sendBtn.disabled = value;
    input.setAttribute('aria-busy', value ? 'true' : 'false');
  };

  const focusableInPanel = (): HTMLElement[] => {
    const selector =
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter(
      (el) => !el.hasAttribute('hidden') && el.getClientRects().length > 0,
    );
  };

  const onPanelKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = focusableInPanel();
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (event.shiftKey) {
      if (active === first || !panel.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const open = () => {
    if (isOpen) return;
    isOpen = true;
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    window.requestAnimationFrame(() => {
      input.focus();
      scrollToEnd();
    });
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  };

  const send = async (rawText: string) => {
    const text = rawText.trim();
    if (!text) {
      input.focus();
      return;
    }
    if (text.length > MAX_CHARS) {
      showError(config.replies.tooLong, 'too-long');
      input.focus();
      return;
    }
    if (busy) return;
    showError(null);
    input.value = '';
    updateCounter();
    if (suggestions) suggestions.hidden = true;
    clearNext();

    appendMessage('user', text);
    history.push({ role: 'user', content: text });
    const thinkingRow = appendThinking();
    setBusy(true);

    /** Say what happened and offer the same question again; it leaves the history until then. */
    const fail = (message: string, sources?: Source[]) => {
      history.pop();
      const row = appendMessage('notice', message, sources);
      const chips = document.createElement('div');
      chips.className = 'jonaki__chips jonaki__next';
      chips.append(makeChip(config.replies.retry, () => void send(text)));
      row.append(chips);
      scrollToRow(row);
    };

    try {
      const response = await fetch('/api/jonaki', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.slice(-6),
          pageLang: config.lang,
        }),
      });
      let data: ApiResponse | null = null;
      try {
        data = (await response.json()) as ApiResponse;
      } catch {
        data = null;
      }
      if (!response.ok || !data || typeof data.reply !== 'string') {
        throw new Error('bad response');
      }
      thinkingRow.remove();
      if (data.status === 'error' || data.status === 'rate_limited') {
        fail(data.reply, data.sources);
      } else {
        const row = appendMessage('assistant', data.reply, data.status === 'answered' ? data.sources : undefined);
        appendNext(row, Array.isArray(data.next) ? data.next.filter((q) => typeof q === 'string') : []);
        scrollToRow(row);
        history.push({
          role: 'assistant',
          content: data.reply,
          signature: typeof data.signature === 'string' ? data.signature : undefined,
        });
        // Keep the outbound context bounded (server keeps the last 6 turns anyway).
        if (history.length > 12) history.splice(0, history.length - 12);
      }
    } catch {
      thinkingRow.remove();
      fail(config.replies.networkError);
    } finally {
      setBusy(false);
      if (isOpen) input.focus();
    }
  };

  closeBtn?.addEventListener('click', close);
  // A source on the page already open is behind the panel, so step aside.
  log.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('.jonaki__sources a')) close();
  });
  panel.addEventListener('keydown', onPanelKeydown);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void send(input.value);
  });

  input.addEventListener('input', updateCounter);

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (!busy) form.requestSubmit();
    }
  });

  root.querySelectorAll<HTMLButtonElement>('[data-jonaki-suggest]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const question = chip.getAttribute('data-jonaki-suggest') || chip.textContent || '';
      if (question && !busy) void send(question);
    });
  });

  updateCounter();

  const ask = (question: string) => {
    open();
    const clean = question.trim();
    if (clean && !busy) void send(clean);
  };

  const api: JonakiApi = { open, close, ask };
  instances.set(root, api);
  return api;
}
