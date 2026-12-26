/** Scene motion: one pause/play switch, and scenes rest while off screen. */
const KEY = 'pa-still';
const root = document.documentElement;
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]');

function apply(still: boolean) {
  root.toggleAttribute('data-still', still);
  buttons.forEach((b) => {
    const label = (still ? b.dataset.play : b.dataset.pause) ?? '';
    b.setAttribute('aria-label', label);
    b.title = label;
  });
}

try {
  if (localStorage.getItem(KEY) === '1') apply(true);
} catch {
  /* storage blocked: motion simply starts on */
}

buttons.forEach((b) =>
  b.addEventListener('click', () => {
    const still = !root.hasAttribute('data-still');
    apply(still);
    try {
      localStorage.setItem(KEY, still ? '1' : '0');
    } catch {
      /* ignore */
    }
  }),
);

const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.target.classList.toggle('is-away', !e.isIntersecting)),
  { rootMargin: '30% 0px' },
);
document.querySelectorAll('[data-scene]').forEach((el) => io.observe(el));

export {};
