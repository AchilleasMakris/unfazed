/** Facts about the studio. */
export const site = {
  name: 'Unfazed',
  /** Set NEXT_PUBLIC_SITE_URL when the site is hosted. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://unfazed.studio',
  email: 'office@unfazed.studio',
  place: 'Larissa, Greece',
  coordinates: '39.6390° N, 22.4191° E',
  founded: '2026',
  founder: 'Achilleas Makris',
  role: 'Founder & Creative Director',
} as const;
