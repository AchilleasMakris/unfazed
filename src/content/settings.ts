import type { Settings } from './types';

/** What shows until a Sanity project is connected. */
export const localSettings: Settings = {
  availability: 'Available for new work — Q1 2027',
  slots: '2 slots open — Q1 2027',
  launched: '5+',
  questions: [
    { q: 'What services does Unfazed provide?', a: 'Brand strategy, visual identity, web design and development in Framer, and motion systems. Hire us for one discipline or the full journey.' },
    { q: 'How long does a brand identity take?', a: 'Most identity projects run six to eight weeks from kick-off to final toolkit. Strategy-only sprints take two to three weeks.' },
    { q: 'What does a project cost?', a: 'Every project is different, so we don’t use a fixed price list. After a short intro call we send a fixed quote with clear deliverables, so there are no surprise invoices.' },
    { q: 'Do you work with early-stage startups?', a: 'Yes. Our lean Launch package for pre-seed and seed teams covers naming support, a core identity and launch assets.' },
    { q: 'Can we edit the website ourselves?', a: 'Absolutely. We build in Framer with a tidy CMS, so your team can update pages, projects and articles without touching code.' },
  ],
};
