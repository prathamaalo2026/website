/** Field Notes: show one topic at a time. Without JavaScript every note is simply shown. */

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
      });
    });
  });
}

document.querySelectorAll<HTMLElement>('[data-pa-notes-filter]').forEach(initNotesFilter);
