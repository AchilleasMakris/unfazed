// Turns the content that ships with the code into Sanity documents.
import { localProjects } from '@/content/projects';
import { localSettings } from '@/content/settings';
import type { Look, Picture, Project } from '@/content/types';

type Doc = { _id: string; _type: string } & Record<string, unknown>;

const reference = (id: string) => ({ _type: 'reference', _ref: id });

export const picturesOf = ({ cover, screen, phone, tablet, parts, gallery }: Project) => [cover, screen, phone, tablet, ...parts.flatMap((p) => [p.picture, p.phone]), ...gallery].filter((p) => p !== undefined);

const spot = ([x, y, zoom]: Look) => ({ _type: 'sanity.imageHotspot', x: x / 100, y: y / 100, width: 1 / zoom, height: 1 / zoom });

/** Every picture the documents point at, as paths inside /public. */
export const seedPictures = localProjects.flatMap((p) => picturesOf(p).map((g) => g.src));
export const seedFilms = localProjects.flatMap((p) => [p.opening, p.film, p.tour].filter((f) => f !== undefined));

/** `asset` gives the Sanity id of an uploaded file. */
export function seedDocuments(asset: (path: string) => string): Doc[] {
  const image = ({ src, alt }: Picture) => ({ _type: 'image', asset: reference(asset(src)), alt });
  const images = (pictures: readonly Picture[]) => pictures.map((g, i) => ({ _key: `picture-${i + 1}`, ...image(g) }));
  const projects = localProjects.map(({ slug, cover, screen, phone, tablet, glass, opening, film, tour, parts, gallery, ...fields }): Doc => ({
    _id: `project-${slug}`,
    _type: 'project',
    ...fields,
    slug: { _type: 'slug', current: slug },
    cover: image(cover),
    ...(screen && { screen: image(screen) }),
    ...(phone && { phone: image(phone) }),
    ...(tablet && { tablet: image(tablet) }),
    ...(glass && { glass: glass.join(', ') }),
    ...(opening && { opening: { _type: 'file', asset: reference(asset(opening)) } }),
    ...(film && { film: { _type: 'file', asset: reference(asset(film)) } }),
    ...(tour && { tour: { _type: 'file', asset: reference(asset(tour)) } }),
    parts: parts.map(({ text, picture, phone: onPhone, look }, i) => ({
      _key: `part-${i + 1}`, _type: 'part', text,
      picture: { ...image(picture), ...(look && { hotspot: spot(look) }) },
      ...(onPhone && { phone: image(onPhone) }),
    })),
    gallery: images(gallery),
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
