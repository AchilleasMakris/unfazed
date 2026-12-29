// Turns the content that ships with the code into Sanity documents.
import { localProjects } from '@/content/projects';
import { localSettings } from '@/content/settings';
import type { Picture } from '@/content/types';

type Doc = { _id: string; _type: string } & Record<string, unknown>;

const reference = (id: string) => ({ _type: 'reference', _ref: id });

/** Every picture the documents point at, as paths inside /public. */
export const seedFiles = localProjects.flatMap((p) => [p.cover, ...p.gallery].map((g) => g.src));

/** `asset` gives the Sanity id of an uploaded file. */
export function seedDocuments(asset: (path: string) => string): Doc[] {
  const image = ({ src, alt }: Picture) => ({ _type: 'image', asset: reference(asset(src)), alt });
  const projects = localProjects.map(({ slug, cover, gallery, ...fields }): Doc => ({
    _id: `project-${slug}`,
    _type: 'project',
    ...fields,
    slug: { _type: 'slug', current: slug },
    cover: image(cover),
    gallery: gallery.map((g, i) => ({ _key: `picture-${i + 1}`, ...image(g) })),
  }));
  const settings: Doc = {
    _id: 'settings',
    _type: 'settings',
    projects: projects.map((p) => ({ _key: p._id, ...reference(p._id), _weak: true })),
    availability: localSettings.availability,
    slots: localSettings.slots,
    launched: localSettings.launched,
    questions: localSettings.questions.map(({ q, a }, i) => ({ _key: `question-${i + 1}`, _type: 'question', question: q, answer: a })),
  };
  return [...projects, settings];
}
