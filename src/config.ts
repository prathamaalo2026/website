/**
 * Site-wide configuration. Facts here come from docs/content.md and PLAN.md §2.
 * Nothing here may invent a date, place, number, or status.
 */
export const SITE = {
  name: 'Pratham Aalo',
  nameBn: 'প্রথম আলো',
  url: 'https://prathamaalo.vercel.app',
  email: 'prathamaalo2026@gmail.com',
  /** Footer "last updated" date (ISO yyyy-mm-dd). Update when copy changes. */
  updated: '2026-12-17',
  /** Bengal indigo --neel, for the browser theme-color meta tag. */
  themeColor: '#24346a',
} as const;

/**
 * Google Form URLs.
 * TODO(team): paste the real URLs before launch. Until then FormHandoff shows the
 * explanation, a dev-only TODO marker, and falls back to the contact email in
 * production builds (never a dead button).
 */
export const MEMBERSHIP_FORM_URL: string | null = null;
export const PLACE_FORM_URL: string | null = null;
