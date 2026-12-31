import type { Picture } from './types';

export type Service = {
  id: string;
  name: string;
  /** What it is called in the contact form. */
  need: string;
  /** One line, for the panel on the homepage. */
  short: string;
  chips: readonly string[];
  /** Without a picture it is shown by the movement in components/MotionStudy.tsx. */
  image?: Picture;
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
    name: 'Web Design',
    need: 'Web design',
    short: 'A website that looks like you and nobody else, on phones and on computers.',
    chips: ['Layout', 'Typography', 'Colour', 'Mobile'],
    image: { src: '/services/screens.jpg', alt: 'A wall of websites we made, on phone and computer screens', width: 1200, height: 1425 },
    lead: 'A website that looks like you and nobody else, on phones and on\u00a0computers.',
    text: 'We start from what you do and who visits you. You see the pages early, in your own browser, and we change them together until they fit.',
    included: ['Site structure', 'Design of every page', 'Typography and colours', 'Phone, tablet and computer layouts', 'Your texts and photos in place'],
    timeline: '4–8 weeks',
    idealFor: 'New websites, redesigns',
    button: 'Plan your website',
  },
  {
    id: 'web-development',
    name: 'Web Development',
    need: 'Web development',
    short: 'Built in React and Next.js. Full of motion or calm and simple, and fast either way.',
    chips: ['React', 'Next.js', 'Animation', 'CMS'],
    lead: 'Built in React and Next.js. Full of motion or calm and simple, and fast either\u00a0way.',
    text: 'We write the site as real code, so it can move the way your brand does and still load quickly. Design and development run together, so one timeline covers both.',
    included: ['React and Next.js build', 'Animations, or none at all', 'A CMS, if you want to edit it yourself', 'Search engine basics', 'Tests on phones and computers', 'Launch on your domain'],
    timeline: '4–8 weeks',
    idealFor: 'Company sites, portfolios, launches',
    button: 'Build your website',
  },
  {
    id: 'email-forms',
    name: 'Email & Forms',
    need: 'Email and forms',
    short: 'Email on your own domain, and a contact form that sends every message to your inbox.',
    chips: ['Your domain', 'Mailboxes', 'Contact forms'],
    image: { src: '/services/email.jpg', alt: 'A large at sign above an envelope and an email address', width: 1400, height: 1800 },
    lead: 'Email on your own domain, and a contact form that sends every message to your\u00a0inbox.',
    text: 'An address with your own name looks better than a free one. We set up the mailboxes with Zoho, connect them to your domain, and make sure that what people write on your website reaches you.',
    included: ['Email on your domain', 'Mailboxes for your team', 'Contact form on your website', 'Messages sent straight to your inbox'],
    timeline: 'With your site',
    idealFor: 'New businesses, new domains',
    button: 'Set up your email',
  },
  {
    id: 'dashboards',
    name: 'Dashboards',
    need: 'Dashboard',
    short: 'Your analytics on one clear screen, designed for the people who read it.',
    chips: ['Analytics', 'Charts', 'Interface'],
    image: { src: '/services/dashboard.jpg', alt: 'A screen of charts: a line that rises, a row of bars and a ring', width: 1400, height: 1800 },
    lead: 'Your analytics on one clear screen, designed for the people who read\u00a0it.',
    text: 'If your numbers live in tools that nobody opens, we design and build a screen that shows what matters to you and leaves out the rest.',
    included: ['A choice of what to show', 'Interface design', 'Charts and tables', 'Phone and computer layouts'],
    timeline: 'Agreed upfront',
    idealFor: 'Teams that follow their numbers',
    button: 'Plan your dashboard',
  },
];

export const ways: readonly { id: string; name: string; title: string; text: string; time: string }[] = [
  { id: 'changes', name: 'Change by change', title: 'Ask when you need something.', text: 'No subscription. You write to us, we send you a price, and we start when you say yes.', time: 'When you ask' },
  { id: 'website', name: 'New website', title: 'From the first call to launch day.', text: 'Design, development, email and contact form, by the same small team from start to finish.', time: '4–8 weeks' },
  { id: 'care', name: 'Monthly care', title: 'Your website, looked after.', text: 'A fixed monthly fee for changes, updates and small fixes, for as long as you want it.', time: 'Every month' },
];

export const steps = [
  { name: 'Talk', text: 'A first call about what you do, who visits you and what the website has to do for you.', time: 'Week 1' },
  { name: 'Plan', text: 'We agree on the pages, the features, the date and a fixed price. Then we start.', time: 'Week 2' },
  { name: 'Design', text: 'You see real pages early, on your own phone and computer, and tell us what to change.', time: 'Weeks 2 to 4' },
  { name: 'Build & Test', text: 'We build the pages, the motion and the forms, and test them on phones and computers.', time: 'Weeks 3 to 7' },
  { name: 'Launch & Care', text: 'We put it live on your domain. After that: monthly care, or a change whenever you ask.', time: 'Weeks 4 to 8' },
] as const;
