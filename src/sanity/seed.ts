// Turns the content that ships with the code into Sanity documents.
import { localProjects } from '@/content/projects';
import { localSettings } from '@/content/settings';
import type { Brand, Picture, Project } from '@/content/types';

type Doc = { _id: string; _type: string } & Record<string, unknown>;

const reference = (id: string) => ({ _type: 'reference', _ref: id });

const drawingsOf = ({ logo, mark, type, details }: Brand) => [logo, mark?.picture, ...type.map((t) => t.picture), ...details.map((d) => d.picture)];
export const picturesOf = ({ cover, screen, phone, parts, gallery, brand }: Project) => [cover, screen, phone, ...parts.flatMap((p) => [p.picture, p.phone]), ...gallery, ...(brand ? drawingsOf(brand) : [])].filter((p) => p !== undefined);

/** Every picture the documents point at, as paths inside /public. */
export const seedPictures = localProjects.flatMap((p) => picturesOf(p).map((g) => g.src));
export const seedFilms = localProjects.flatMap((p) => [p.film, p.filmPhone, p.tour].filter((f) => f !== undefined));

/** `asset` gives the Sanity id of an uploaded file. */
export function seedDocuments(asset: (path: string) => string): Doc[] {
  const image = ({ src, alt }: Picture) => ({ _type: 'image', asset: reference(asset(src)), alt });
  const images = (pictures: readonly Picture[]) => pictures.map((g, i) => ({ _key: `picture-${i + 1}`, ...image(g) }));
  const board = ({ logo, mark, colours, type, details, ...rest }: Brand) => ({
    ...rest,
    logo: image(logo),
    ...(mark && { mark: { ...image(mark.picture), ground: mark.ground } }),
    colours: colours.map((c, i) => ({ _key: `colour-${i + 1}`, _type: 'colour', ...c })),
    type: type.map(({ picture, ...t }, i) => ({ _key: `type-${i + 1}`, _type: 'typeface', ...t, picture: image(picture) })),
    details: details.map(({ picture, ground }, i) => ({ _key: `detail-${i + 1}`, ...image(picture), ground })),
  });
  const projects = localProjects.map(({ slug, cover, screen, phone, film, filmPhone, tour, parts, gallery, brand, ...fields }): Doc => ({
    _id: `project-${slug}`,
    _type: 'project',
    ...fields,
    slug: { _type: 'slug', current: slug },
    cover: image(cover),
    ...(screen && { screen: image(screen) }),
    ...(phone && { phone: image(phone) }),
    ...(film && { film: { _type: 'file', asset: reference(asset(film)) } }),
    ...(filmPhone && { filmPhone: { _type: 'file', asset: reference(asset(filmPhone)) } }),
    ...(tour && { tour: { _type: 'file', asset: reference(asset(tour)) } }),
    parts: parts.map(({ text, picture, phone: onPhone }, i) => ({
      _key: `part-${i + 1}`, _type: 'part', text,
      picture: image(picture),
      ...(onPhone && { phone: image(onPhone) }),
    })),
    gallery: images(gallery),
    ...(brand && { brand: board(brand) }),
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
