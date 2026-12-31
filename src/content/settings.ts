import type { Settings } from './types';

/** What shows until a Sanity project is connected. */
export const localSettings: Settings = {
  availability: 'Q1 2027',
  slots: '2 slots open, Q1 2027',
  launched: '5+',
  questions: [
    { q: 'What does Unfazed do?', a: 'We design and build websites: marketing sites, web apps, online shops, redesigns and migrations. We also set up email on your own domain, contact forms, and dashboards for your analytics.' },
    { q: 'How long does a website take?', a: 'Four to eight weeks for most websites. It depends on the number of pages, the motion and how soon the texts and photos are ready. We agree on a date before we start.' },
    { q: 'What does a project cost?', a: 'Every project is different, so we don’t use a fixed price list. After a short intro call we send a fixed quote with clear deliverables, so there are no surprise invoices.' },
    { q: 'What happens after launch?', a: 'You choose. Monthly care covers changes, updates and small fixes for a fixed fee. Or you write to us when you need something, and we send a price for that one change.' },
    { q: 'Can we edit the website ourselves?', a: 'Yes, if you want to. We can add a tidy CMS, so your team can update pages, projects and articles without touching code.' },
  ],
};
