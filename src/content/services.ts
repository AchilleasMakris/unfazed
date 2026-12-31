export type Service = {
  id: string;
  name: string;
  /** What it is called in the contact form. */
  need: string;
  /** One line that answers why. */
  text: string;
  chips: readonly string[];
  /** Its drawing, as a plan and built: drawings/plans, see sections/Plan.tsx. */
  drawing: 'amphora' | 'butterfly' | 'horse' | 'octopus' | 'owl' | 'peacock' | 'stork' | 'storks';
  /** A project that shows it. */
  project?: string;
};

/** What clients ask for, in the words they use. The first four are also in the menu. */
export const services: readonly Service[] = [
  { id: 'marketing-sites', name: 'Marketing sites', need: 'Marketing site', text: 'Pages that explain what you do and make it easy to reach you.', chips: ['Design', 'Next.js', 'Animation'], drawing: 'horse', project: 'allie-wine-office' },
  { id: 'web-apps', name: 'Web apps', need: 'Web app', text: 'Tools that your customers or your team use in the browser.', chips: ['Interface', 'React', 'Next.js'], drawing: 'octopus', project: 'study-saga' },
  { id: 'headless-ecommerce', name: 'Headless ecommerce', need: 'Online shop', text: 'Your shop keeps its checkout. We design and build the rest.', chips: ['Shop design', 'Product pages', 'Next.js'], drawing: 'amphora' },
  { id: 'redesigns', name: 'Redesigns', need: 'Redesign', text: 'A new design and new code for the website you already have.', chips: ['New design', 'Faster pages', 'Same domain'], drawing: 'butterfly' },
  { id: 'migrations', name: 'Migrations', need: 'Migration', text: 'We move your texts and photos, and you keep your web address.', chips: ['Content moved', 'Links kept', 'Same domain'], drawing: 'storks' },
  { id: 'portfolios', name: 'Portfolios', need: 'Portfolio', text: 'Your work shown large, with the text kept short.', chips: ['Galleries', 'Projects', 'CMS'], drawing: 'peacock', project: 'marios-chadoulos' },
  { id: 'dashboards', name: 'Dashboards', need: 'Dashboard', text: 'Your analytics on one clear screen.', chips: ['Analytics', 'Charts', 'Interface'], drawing: 'owl' },
  { id: 'email-forms', name: 'Email & forms', need: 'Email and forms', text: 'Email on your own domain, and forms that reach your inbox.', chips: ['Your domain', 'Mailboxes', 'Contact forms'], drawing: 'stork' },
];

/** What comes with every website, whatever it is for. */
export const every = {
  picture: { src: '/services/screens.jpg', alt: 'A wall of websites we made, on phone and computer screens' },
  lead: 'Coded in React and Next.js, and tested on phones and computers before launch.',
  text: 'The design can be animated or calm, as it suits you. You see real pages early, in your own browser and on your phone, and tell us what to change.',
  included: ['Design of every page', 'Phone, tablet and computer layouts', 'Contact form that reaches your inbox', 'A CMS, if you want to edit it yourself', 'Search engine basics', 'Launch on your domain'],
  timeline: '4–8 weeks',
  after: 'Monthly care, or a change when you ask',
} as const;

export const ways: readonly { id: string; name: string; title: string; text: string; time: string }[] = [
  { id: 'changes', name: 'Change by change', title: 'Ask when you need something.', text: 'You write to us, we send you a price, and we start when you say yes.', time: 'When you ask' },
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
