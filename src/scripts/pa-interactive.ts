/**
 * Lightweight progressive enhancements for interactive tabs (Phase Explorer,
 * Applied Learning Switcher), Field Notes filtering, and inline Jonaki prompts.
 * Zero dependencies; full keyboard support (ArrowLeft/ArrowRight/Home/End).
 */

function initTablist(root: HTMLElement): void {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
  if (tabs.length === 0 || panels.length === 0) return;

  const activate = (nextTab: HTMLButtonElement, moveFocus = false) => {
    const targetId = nextTab.getAttribute('aria-controls');
    tabs.forEach((tab) => {
      const active = tab === nextTab;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      tab.closest('[data-pa-tab-item]')?.classList.toggle('is-selected', active);
    });
    panels.forEach((panel) => {
      panel.hidden = panel.id !== targetId;
    });
    if (moveFocus) nextTab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab, false));
    tab.addEventListener('keydown', (event) => {
      let nextIndex = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;
      if (nextIndex >= 0) {
        event.preventDefault();
        activate(tabs[nextIndex], true);
      }
    });
  });
}

function initNotesFilter(bar: HTMLElement): void {
  const buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>('[data-filter-value]'));
  const scope = bar.closest('main') || document;
  const articles = Array.from(scope.querySelectorAll<HTMLElement>('[data-note-tag]'));
  if (buttons.length === 0 || articles.length === 0) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.filterValue || 'all';
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      articles.forEach((article) => {
        const tag = article.dataset.noteTag || '';
        const show = chosen === 'all' || tag === chosen;
        article.hidden = !show;
        const prev = article.previousElementSibling;
        if (prev?.classList.contains('container') && prev.querySelector('.stitch-rule')) {
          (prev as HTMLElement).hidden = !show;
        }
      });
    });
  });
}

function initJonakiTriggers(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-pa-ask]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const question = btn.dataset.paAsk || '';
      window.dispatchEvent(new CustomEvent('pa:ask-jonaki', { detail: { question } }));
    });
  });
}

document.querySelectorAll<HTMLElement>('[data-pa-tabs]').forEach(initTablist);
document.querySelectorAll<HTMLElement>('[data-pa-notes-filter]').forEach(initNotesFilter);
initJonakiTriggers();
