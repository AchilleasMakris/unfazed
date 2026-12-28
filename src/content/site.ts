/** Facts that are the same in every language. */
export const site = {
  name: 'Unfazed',
  /** Set NEXT_PUBLIC_SITE_URL when the site is hosted. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://unfazed.studio',
  email: 'office@unfazed.studio',
  founded: '2026',
  founder: 'Achilleas Makris',
} as const;
