/** Facts about the studio. */
export const site = {
  name: 'Unfazed',
  /** Set NEXT_PUBLIC_SITE_URL when the site is hosted. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.unfazed.studio',
  email: 'office@unfazed.studio',
  place: 'Larissa, Greece',
  coordinates: '39.6390° N, 22.4191° E',
  founded: '2026',
  founder: 'Achilleas Makris',
  role: 'Founder & Creative Director',
  /** The founder's own words: a greeting, then who we are. */
  note: [
    'Hi there, nice\u00a0to\u00a0meet\u00a0you.',
    'I’m the founder of Unfazed. We’re a small web design and development studio, and we build websites that people remember.',
    'We design them, we build them, and we’re still here after launch.',
  ],
} as const;
