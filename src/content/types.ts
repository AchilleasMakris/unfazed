export type Lang = 'en' | 'el';

/** A headline broken by hand into lines. Each language breaks where it reads best. */
export type Lines = readonly string[];

export type Meta = { title: string; description: string };

export type Service = {
  id: 'web' | 'identity' | 'strategy' | 'motion';
  name: string;
  short: string;
  lead: string;
  body: string;
  included: readonly string[];
  time: string;
  idealFor: string;
};

export type Stage = {
  name: string;
  text: string;
  when: string;
  /** Start and end on the chart, in weeks. `open` means it carries on after launch. */
  from: number;
  to: number;
  open?: boolean;
};

export type Picture = { src: string; alt: Record<Lang, string>; width: number; height: number };

export type Project = {
  slug: string;
  client: string;
  url: string;
  domain: string;
  /** What fills the corner. The text colour on it is worked out from this. */
  corner: string;
  /** Position in the cover that must stay visible when it is cropped, e.g. "30% 50%". */
  focus?: string;
  cover: string;
  /** A short silent recording of the live site. */
  video?: string;
  gallery: readonly Picture[];
  copy: Record<Lang, ProjectCopy>;
};

export type ProjectCopy = {
  sector: string;
  title: string;
  summary: string;
  scope: string;
  business: string;
  does: readonly string[];
};

export type Dict = {
  lang: Lang;
  skip: string;
  nav: {
    label: string; work: string; services: string; studio: string; contact: string; home: string;
    menu: string; close: string; cta: string; otherLang: string; otherLangLabel: string;
  };
  meta: Record<'home' | 'work' | 'services' | 'studio' | 'contact' | 'legal' | 'notFound', Meta>;
  hero: { title: Lines; intro: string; cta: string; corner: string };
  statement: { text: string; link: string };
  stage: { title: string; view: string; all: string; list: string; pause: string; play: string };
  services: { title: Lines; intro: string; items: readonly Service[]; more: string };
  process: { title: Lines; intro: string; week: string; stages: readonly Stage[] };
  founder: { name: string; role: string; note: readonly string[]; place: string; availability: string; alt: string; link: string };
  faq: { title: Lines; intro: string; ask: string; items: readonly { q: string; a: string }[] };
  cta: { title: Lines; button: string; email: string; availability: string };
  footer: { place: string; legal: string; nav: string; top: string };
  work: { title: Lines; intro: string };
  project: { business: string; does: string; visit: string; scope: string; sector: string; next: string; newTab: string };
  servicesPage: {
    title: Lines; intro: string; jump: string; included: string; time: string; idealFor: string; start: string;
    waysTitle: Lines; waysIntro: string; ways: readonly { name: string; lead: string; text: string; time: string }[]; enquire: string;
  };
  studioPage: { title: Lines; intro: string; belief: string; rulesTitle: Lines; rules: readonly { name: string; text: string }[]; clientsTitle: string };
  contactPage: {
    title: Lines; intro: string; details: { email: string; studio: string; place: string; availability: string; slots: string };
    form: {
      label: string; name: string; email: string; company: string; optional: string; need: string; needs: readonly string[]; message: string; messageHint: string;
      send: string; sending: string; promise: string; privacy: string; privacyLink: string;
      errors: { name: string; email: string; message: string; summary: string };
      sent: { title: string; text: string }; failed: { title: string; text: string; link: string };
      subject: string;
    };
  };
  legal: { title: Lines; intro: string; updated: string; sections: readonly { id: string; title: string; blocks: readonly { heading?: string; text: string }[] }[] };
  notFound: { title: Lines; text: string; home: string; work: string };
};
