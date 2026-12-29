import type { Picture } from './types';

export type Service = {
  id: string;
  name: string;
  image: Picture;
  /** One line, for the panel on the homepage. */
  short: string;
  chips: readonly string[];
  lead: string;
  text: string;
  included: readonly string[];
  timeline: string;
  idealFor: string;
  button: string;
};

export const services: readonly Service[] = [
  {
    id: 'brand-strategy',
    name: 'Brand Strategy',
    image: { src: '/services/brand-strategy.jpg', alt: 'Open cream gift box with orange packets on satin', width: 904, height: 1200 },
    short: 'Positioning, naming direction and a brand platform your whole team can repeat in one breath.',
    chips: ['Research', 'Positioning', 'Naming', 'Platform'],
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
    image: { src: '/services/visual-identity.jpg', alt: 'Snack packets in bright colours with Asian lettering', width: 904, height: 1200 },
    short: 'Logo, type, colour and image language, built as a living system and delivered as a toolkit.',
    chips: ['Logo', 'Typography', 'Colour', 'Guidelines', 'Toolkit'],
    lead: 'Logo, type, colour and image language, built as a living system your team can actually use.',
    text: 'We turn the strategy into a visual system that works everywhere, from a favicon to a billboard. Two bold routes, one chosen and pushed hard, then delivered as a toolkit rather than a PDF nobody opens.',
    included: ['Logo and mark system', 'Typography and colour palette', 'Art direction and imagery', 'Iconography and graphic devices', 'Brand guidelines', 'Ready-to-use templates'],
    timeline: '6–8 weeks',
    idealFor: 'Launches, repositioning, growing teams',
    button: 'Build your identity',
  },
  {
    id: 'web-design',
    name: 'Web Design & Dev',
    image: { src: '/services/web-design.jpg', alt: '3D model of an orange screen between bare trees', width: 1600, height: 1067 },
    short: 'Award-ready Framer sites with motion baked in. Your team edits everything after launch.',
    chips: ['UX', 'UI', 'Framer', 'CMS', 'SEO'],
    lead: 'Award-ready Framer sites with motion baked in, plus a tidy CMS your team edits after launch.',
    text: 'We design and build fast, accessible websites in Framer. Every page is made from reusable components and styles, so your team can publish updates confidently long after we hand over.',
    included: ['UX strategy and sitemap', 'Wireframes and UI design', 'Framer build and interactions', 'CMS setup and content structure', 'SEO and performance basics', 'Handover training'],
    timeline: '4–8 weeks',
    idealFor: 'Launches, redesigns, campaign sites',
    button: 'Plan your website',
  },
  {
    id: 'motion-systems',
    name: 'Motion Systems',
    image: { src: '/services/motion-systems.jpg', alt: 'Blurred light trails of traffic on a curved road', width: 800, height: 1200 },
    short: 'Motion principles, launch films and social kits that make the brand feel alive everywhere.',
    chips: ['Motion Identity', 'Launch Film', 'Social Kit'],
    lead: 'Motion principles, launch films and social kits that make the brand feel alive on every screen.',
    text: 'Motion is often the first thing people notice. We define how your brand moves in plain rules, then build the films, templates and UI specs that keep every screen consistent.',
    included: ['Motion principles', 'Animated logo', 'Launch film', 'Social and ad templates', 'UI motion specs', 'After Effects and Framer libraries'],
    timeline: '3–6 weeks',
    idealFor: 'Product launches, campaigns, app brands',
    button: 'Bring it to life',
  },
];

export const ways = [
  { name: '01 — Sprint', title: 'One focused problem, solved fast.', text: 'A two to three week engagement for a naming sprint, a positioning reset or a campaign idea. Small team, quick decisions.', time: '2–3 weeks' },
  { name: '02 — Full brand', title: 'From first workshop to launch day.', text: 'Strategy, identity, website and launch assets delivered by one small team, with no handoffs in between.', time: '8–14 weeks' },
  { name: '03 — Partnership', title: 'Ongoing support after launch.', text: 'A monthly retainer for teams that need regular design, motion and web updates without hiring in-house.', time: 'Monthly' },
] as const;

export const steps = [
  { name: '1. Discover', text: 'Workshops, interviews and an honest audit. We map the market and find the tension your brand can own.', time: '1 — 2 weeks' },
  { name: '2. Research & Strategy', text: 'Positioning, naming direction and a brand platform distilled into one idea the team can repeat.', time: '2 — 3 weeks' },
  { name: '3. Design', text: 'Two bold routes, one chosen and pushed hard: logo, type, colour, motion and the system that binds them.', time: '3 — 6 weeks' },
  { name: '4. Build & Test', text: 'We craft the site and assets, then test everything on real screens, real shelves and real people.', time: '6 — 7 weeks' },
  { name: '5. Launch & Support', text: 'Guidelines, toolkit and launch assets, plus support so the brand keeps growing after day one.', time: '8 weeks +' },
] as const;
