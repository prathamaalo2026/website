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
