// Turns what the CMS returns into what the site uses. A project that is missing something essential
// is left out instead of breaking the page.
import type { PortableTextBlock } from 'next-sanity';
import type { Glass, Look, Part, Picture, Project, Settings } from '@/content/types';

type CmsPicture = { src?: string | null; alt?: string | null; width?: number | null; height?: number | null; hotspot?: Hotspot | null } | null;
/** The circle on a picture in the editor. Its middle and its size count from 0 to 1. */
export type Hotspot = { x?: number; y?: number; width?: number; height?: number };
export type CmsPart = { text?: string | null; picture?: CmsPicture; phone?: CmsPicture } | null;

export type CmsProject = {
  slug?: string | null; title?: string | null; client?: string | null; url?: string | null; tags?: string | null; year?: string | null;
  cover?: CmsPicture; screen?: CmsPicture; phone?: CmsPicture; tablet?: CmsPicture; opening?: string | null; tour?: string | null; centred?: boolean | null; glass?: string | null; film?: string | null; summary?: string | null; services?: string | null; duration?: string | null;
  body?: PortableTextBlock[] | null; parts?: CmsPart[] | null; colours?: (string | null)[] | null; typefaces?: string | null; gallery?: CmsPicture[] | null; arrange?: string | null;
};

export type CmsSettings = {
  availability?: string | null;
  slots?: string | null;
  launched?: string | null;
  questions?: { question?: string | null; answer?: string | null }[] | null;
};

// Data can be wrong as well as missing, for example after an import.
const text = (v?: unknown) => (typeof v === 'string' && v.trim()) || undefined;
const list = <T,>(v?: T[] | null): NonNullable<T>[] => (Array.isArray(v) ? v.filter((x) => x !== null && typeof x === 'object') as NonNullable<T>[] : []);

/** "19.5, 26.3, 57.9, …": the corners of the laptop screen in the cover, clockwise from the top left. Anything else counts as empty. */
export function toGlass(value?: string | null) {
  const numbers = (text(value)?.split(/[\s,;]+/) ?? []).filter(Boolean).map(Number);
  if (numbers.length !== 8 || !numbers.every((n) => n >= 0 && n <= 100)) return;
  const [x0, y0, x1, y1, x2, y2, x3, y3] = numbers;
  return Math.min(x1, x2) > Math.max(x0, x3) && Math.min(y2, y3) > Math.max(y0, y1) ? (numbers as unknown as Glass) : undefined;
}

// Uploads can be huge, so Sanity makes them smaller before the site makes its own sizes.
const smaller = (src: string) => (src.startsWith('http') ? `${src}?w=2600&fit=max&q=90` : src);

const toPicture = (p: CmsPicture | undefined, alt: string): Picture | null => {
  const src = text(p?.src);
  return src ? { src: smaller(src), alt: text(p?.alt) ?? alt, width: p?.width || 2400, height: p?.height || 1550 } : null;
};

const toPictures = (pictures: CmsPicture[] | null | undefined, alt: string) => list(pictures).map((g) => toPicture(g, alt)).filter((g) => g !== null);

/** The camera moves to the middle of the circle, and the smaller the circle, the closer it comes. */
export function toLook(spot?: Hotspot | null): Look | undefined {
  const { x, y, width, height } = spot ?? {};
  if (![x, y, width, height].every((n) => typeof n === 'number' && n >= 0 && n <= 1)) return;
  const zoom = Math.min(2.2, 1 / Math.max(width!, height!, 0.1));
  return zoom > 1.01 ? [Math.round(x! * 1000) / 10, Math.round(y! * 1000) / 10, Math.round(zoom * 100) / 100] : undefined;
}

/** A sentence without a picture, or a picture without a sentence, is left out. */
const toParts = (parts: CmsPart[] | null | undefined, alt: string) => list(parts).flatMap((p): Part[] => {
  const words = text(p.text), picture = toPicture(p.picture, alt);
  return words && picture ? [{ text: words, picture, phone: toPicture(p.phone, alt) ?? undefined, look: toLook(p.picture?.hotspot) }] : [];
});

const toColour = (value: unknown) => (/^#[0-9a-f]{6}$/i.test(text(value) ?? '') ? text(value)!.toLowerCase() : undefined);

const SAFE_LINK = /^(https?|mailto):/i;

/** A link that does not go to a web page or an email address becomes plain text. */
function safeLinks(block: PortableTextBlock): PortableTextBlock {
  const bad = list(block.markDefs).filter((m) => m._type === 'link' && !SAFE_LINK.test(String(m.href))).map((m) => m._key);
  if (!bad.length) return block;
  const keep = (key: string) => !bad.includes(key);
  return {
    ...block,
    markDefs: block.markDefs?.filter((m) => keep(m._key)),
    children: list(block.children).map((c) => (Array.isArray(c.marks) ? { ...c, marks: c.marks.filter(keep) } : c)),
  };
}

const isEmpty = (block: PortableTextBlock) => block._type === 'block' && !list(block.children).some((c) => text(c.text));
const isHeading = (block?: PortableTextBlock) => /^h\d$/.test(block?.style ?? '');

/** Leaves out empty lines, and headings with nothing under them. */
function tidy(body: PortableTextBlock[]) {
  const filled = body.filter((b) => !isEmpty(b));
  return filled.filter((b, i) => !isHeading(b) || (i + 1 < filled.length && !isHeading(filled[i + 1])));
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function toProject(p: CmsProject | null): Project | null {
  const slug = text(p?.slug), title = text(p?.title), client = text(p?.client);
  const cover = toPicture(p?.cover, client ?? '');
  if (!p || !slug || !SLUG.test(slug) || !title || !client || !cover) return null;
  return {
    slug, title, client, cover,
    screen: toPicture(p.screen, client) ?? undefined,
    phone: toPicture(p.phone, client) ?? undefined,
    tablet: toPicture(p.tablet, client) ?? undefined,
    centred: p.centred === true || undefined,
    glass: toGlass(p.glass),
    opening: text(p.opening),
    film: text(p.film),
    tour: text(p.tour),
    url: /^https?:\/\//i.test(text(p.url) ?? '') ? text(p.url) : undefined,
    tags: text(p.tags) ?? '',
    year: text(p.year),
    summary: text(p.summary) ?? '',
    services: text(p.services),
    duration: text(p.duration),
    body: tidy(list(p.body)).map(safeLinks),
    parts: toParts(p.parts, client),
    colours: (Array.isArray(p.colours) ? p.colours : []).flatMap((c) => toColour(c) ?? []).slice(0, 3),
    typefaces: text(p.typefaces),
    gallery: toPictures(p.gallery, client),
    arrange: p.arrange === 'row' || p.arrange === 'full' ? p.arrange : undefined,
  };
}

/** Leaves out projects that are not finished, and a second project with the same address. */
export function toProjects(rows: (CmsProject | null)[] | null): Project[] {
  const found = new Map<string, Project>();
  list(rows).forEach((row) => { const p = toProject(row); if (p && !found.has(p.slug)) found.set(p.slug, p); });
  return [...found.values()];
}

export function toSettings(s: CmsSettings | null, fallback: Settings): Settings {
  const questions = list(s?.questions).flatMap((r) => (text(r.question) && text(r.answer) ? [{ q: text(r.question)!, a: text(r.answer)! }] : []));
  return {
    availability: text(s?.availability) ?? fallback.availability,
    slots: text(s?.slots) ?? fallback.slots,
    launched: text(s?.launched) ?? fallback.launched,
    questions: questions.length ? questions : fallback.questions,
  };
}
