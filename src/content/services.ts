import type { Picture } from './types';

export type Service = {
  id: string;
  name: string;
  /** What it is called in the contact form. */
  need: string;
  /** One line, for the panel on the homepage. */
  short: string;
  chips: readonly string[];
  image: Picture;
  lead: string;
  text: string;
  included: readonly string[];
  timeline: string;
  idealFor: string;
  button: string;
};

export const services: readonly Service[] = [
  {
    id: 'web-design',
    name: 'Web Design & Dev',
    need: 'Website',
    short: 'Award-ready Framer sites with motion baked\u00a0in. Your team edits everything after launch.',
    chips: ['UX', 'UI', 'Framer', 'CMS', 'SEO'],
    image: { src: '/services/websites.jpg', alt: 'A wall of websites we made, on phone and computer screens', width: 1200, height: 1425 },
    lead: 'Award-ready Framer sites with motion baked\u00a0in, plus a tidy CMS your team edits after launch.',
    text: 'We design and build fast, accessible websites in Framer. Every page is made from reusable components and styles, so your team can publish updates confidently long after we hand over.',
    included: ['UX strategy and sitemap', 'Wireframes and UI design', 'Framer build and interactions', 'CMS setup and content structure', 'SEO and performance basics', 'Handover training'],
    timeline: '4–8 weeks',
    idealFor: 'Launches, redesigns, campaign sites',
    button: 'Plan your website',
  },
  {
    id: 'brand-strategy',
    name: 'Brand Strategy',
    need: 'Brand strategy',
    short: 'Positioning, naming direction and a brand platform your whole team can repeat in one breath.',
    chips: ['Research', 'Positioning', 'Naming', 'Platform'],
    image: { src: '/services/brand-strategy.jpg', alt: 'An open gift box with folded cards inside, on satin', width: 904, height: 1200 },
    lead: 'Positioning, naming direction and a brand platform your whole team can repeat in one breath.',
    text: 'Every strong brand starts with a clear point of view. We run workshops with your team, talk to your customers and audit the market honestly, then distil everything into one idea your brand can own.',
    included: ['Stakeholder workshops', 'Customer and market research', 'Positioning and brand idea', 'Naming direction', 'Messaging and tone of voice', 'Brand platform document'],
    timeline: '2–4 weeks',
    idealFor: 'New ventures, rebrands, mergers',
    button: 'Start with strategy',
  },
  {
    id: 'visual-identity',
    name: 'Visual Identity',
    need: 'Visual identity',
    short: 'Logo, type, colour and image language, built as a living system and delivered as a toolkit.',
    chips: ['Logo', 'Typography', 'Colour', 'Guidelines', 'Toolkit'],
    image: { src: '/services/visual-identity.jpg', alt: 'Snack packets with large Asian lettering, side by side', width: 904, height: 1200 },
    lead: 'Logo, type, colour and image language, built as a living system your team can actually use.',
    text: 'We turn the strategy into a visual system that works everywhere, from a favicon to a billboard. Two bold routes, one chosen and pushed hard, then delivered as a toolkit rather than a PDF nobody opens.',
    included: ['Logo and mark system', 'Typography and colour palette', 'Art direction and imagery', 'Iconography and graphic devices', 'Brand guidelines', 'Ready-to-use templates'],
    timeline: '6–8 weeks',
    idealFor: 'Launches, repositioning, growing teams',
    button: 'Build your identity',
  },
  {
    id: 'motion-systems',
    name: 'Motion Systems',
    need: 'Motion',
    short: 'Motion principles, launch films and social kits that make the brand feel alive everywhere.',
    chips: ['Motion Identity', 'Launch Film', 'Social Kit'],
    image: { src: '/services/motion-systems.jpg', alt: 'Light trails of traffic on a curved road at night', width: 800, height: 1200 },
    lead: 'Motion principles, launch films and social kits that make the brand feel alive on every screen.',
    text: 'Motion is often the first thing people notice. We define how your brand moves in plain rules, then build the films, templates and UI specs that keep every screen consistent.',
    included: ['Motion principles', 'Animated logo', 'Launch film', 'Social and ad templates', 'UI motion specs', 'After Effects and Framer libraries'],
    timeline: '3–6 weeks',
    idealFor: 'Product launches, campaigns, app brands',
    button: 'Bring it to life',
  },
];

/** `weeks`: how long it takes at least and at most, for the drawing. Without it there is no end. */
export const ways: readonly { id: string; name: string; title: string; text: string; time: string; weeks?: readonly [number, number] }[] = [
  { id: 'sprint', name: 'Sprint', title: 'One focused problem, solved fast.', text: 'A two to three week engagement for a naming sprint, a positioning reset or a campaign idea. Small team, quick decisions.', time: '2–3 weeks', weeks: [2, 3] },
  { id: 'full-brand', name: 'Full brand', title: 'From first workshop to launch day.', text: 'Strategy, identity, website and launch assets delivered by one small team, with no handoffs in between.', time: '8–14 weeks', weeks: [8, 14] },
  { id: 'partnership', name: 'Partnership', title: 'Ongoing support after launch.', text: 'A monthly retainer for teams that need regular design, motion and web updates without hiring in-house.', time: 'Monthly' },
];

export const steps = [
  { name: 'Discover', text: 'Workshops, interviews and an honest audit. We map the market and find the tension your brand can own.', time: 'Weeks 1 to 2' },
  { name: 'Research & Strategy', text: 'Positioning, naming direction and a brand platform distilled into one idea the team can repeat.', time: 'Weeks 2 to 3' },
  { name: 'Design', text: 'Two bold routes, one chosen and pushed hard: logo, type, colour, motion and the system that binds them.', time: 'Weeks 3 to 6' },
  { name: 'Build & Test', text: 'We craft the site and assets, then test everything on real screens, real shelves and real people.', time: 'Weeks 6 to 7' },
  { name: 'Launch & Support', text: 'Guidelines, toolkit and launch assets, plus support so the brand keeps growing after day one.', time: 'From week 8' },
] as const;
