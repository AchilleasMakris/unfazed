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
    'I’m the founder of Unfazed. We’re a brand design agency helping ambitious businesses build brands that stand out and mean something.',
    'We turn complex ideas into clear positioning, distinctive identities, and cohesive brand experiences.',
  ],
} as const;
