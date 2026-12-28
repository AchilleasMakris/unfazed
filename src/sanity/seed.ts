// Turns the content that ships with the code into Sanity documents.
import { el } from '@/content/el';
import { en } from '@/content/en';
import { localProjects } from '@/content/projects';
import type { ProjectCopy } from '@/content/types';

type Doc = { _id: string; _type: string } & Record<string, unknown>;
type Say = { _type: 'bothString' | 'bothText'; en: string; el: string };

const line = (e: string, g: string): Say => ({ _type: 'bothString', en: e, el: g });
const text = (e: string, g: string): Say => ({ _type: 'bothText', en: e, el: g });
const reference = (id: string) => ({ _type: 'reference', _ref: id });

/** Every file the documents point at, as paths inside /public. */
export const seedFiles = localProjects.flatMap((p) => [
  { path: p.cover, kind: 'image' as const },
  ...(p.video ? [{ path: p.video, kind: 'file' as const }] : []),
  ...p.gallery.map((g) => ({ path: g.src, kind: 'image' as const })),
]);

/** `asset` gives the Sanity id of an uploaded file. */
export function seedDocuments(asset: (path: string) => string): Doc[] {
  const projects = localProjects.map((p): Doc => {
    const say = (key: Exclude<keyof ProjectCopy, 'does'>, as: typeof line) => as(p.copy.en[key], p.copy.el[key]);
    return {
      _id: `project-${p.slug}`,
      _type: 'project',
      client: p.client,
      slug: { _type: 'slug', current: p.slug },
      url: p.url,
      corner: p.corner,
      ...(p.focus ? { focus: p.focus } : {}),
      cover: { _type: 'image', asset: reference(asset(p.cover)) },
      ...(p.video ? { video: { _type: 'file', asset: reference(asset(p.video)) } } : {}),
      gallery: p.gallery.map((g, i) => ({ _key: `picture-${i + 1}`, _type: 'image', asset: reference(asset(g.src)), alt: line(g.alt.en, g.alt.el) })),
      sector: say('sector', line),
      title: say('title', line),
      summary: say('summary', text),
      scope: say('scope', line),
      business: say('business', text),
      does: p.copy.en.does.map((d, i) => ({ _key: `does-${i + 1}`, ...text(d, p.copy.el.does[i]) })),
    };
  });
  const settings: Doc = {
    _id: 'settings',
    _type: 'settings',
    projects: projects.map((p) => ({ _key: p._id, ...reference(p._id) })),
    availability: line(en.founder.availability, el.founder.availability),
    slots: line(en.cta.availability, el.cta.availability),
    questions: en.faq.items.map((q, i) => ({ _key: `question-${i + 1}`, _type: 'question', question: line(q.q, el.faq.items[i].q), answer: text(q.a, el.faq.items[i].a) })),
  };
  return [...projects, settings];
}
