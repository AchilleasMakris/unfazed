// Turns what the CMS returns into what the site uses. A project that is missing something essential
// is left out instead of breaking the page.
import type { PortableTextBlock } from 'next-sanity';
import type { Brand, Part, Picture, Project, Settings } from '@/content/types';

type CmsPicture = { src?: string | null; alt?: string | null; width?: number | null; height?: number | null } | null;
export type CmsPart = { text?: string | null; picture?: CmsPicture; phone?: CmsPicture } | null;

export type CmsBrand = {
  ground?: string | null; pictorial?: boolean | null; full?: boolean | null; logo?: CmsPicture; mark?: (CmsPicture & { ground?: string | null }) | null;
  colours?: ({ name?: string | null; hex?: string | null } | null)[] | null;
  type?: ({ family?: string | null; note?: string | null; ground?: string | null; picture?: CmsPicture } | null)[] | null;
  details?: ((CmsPicture & { ground?: string | null }) | null)[] | null;
} | null;

export type CmsProject = {
  slug?: string | null; title?: string | null; client?: string | null; url?: string | null; tags?: string | null; year?: string | null;
  cover?: CmsPicture; screen?: CmsPicture; phone?: CmsPicture; tour?: string | null; film?: string | null; filmPhone?: string | null; summary?: string | null; services?: string | null; duration?: string | null;
  body?: PortableTextBlock[] | null; parts?: CmsPart[] | null; gallery?: CmsPicture[] | null; arrange?: string | null; brand?: CmsBrand;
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

// Uploads can be huge, so Sanity makes them smaller before the site makes its own sizes.
const smaller = (src: string) => (src.startsWith('http') ? `${src}?w=2600&fit=max&q=90` : src);

const toPicture = (p: CmsPicture | undefined, alt: string): Picture | null => {
  const src = text(p?.src);
  return src ? { src: smaller(src), alt: text(p?.alt) ?? alt, width: p?.width || 2400, height: p?.height || 1550 } : null;
};

const toPictures = (pictures: CmsPicture[] | null | undefined, alt: string) => list(pictures).map((g) => toPicture(g, alt)).filter((g) => g !== null);

/** A sentence without a picture, or a picture without a sentence, is left out. */
const toParts = (parts: CmsPart[] | null | undefined, alt: string) => list(parts).flatMap((p): Part[] => {
  const words = text(p.text), picture = toPicture(p.picture, alt);
  return words && picture ? [{ text: words, picture, phone: toPicture(p.phone, alt) ?? undefined }] : [];
});

/** A board needs a logo and the colour under it. What is not whole in the rest of it is left out. */
function toBrand(b: CmsBrand | undefined, client: string): Brand | undefined {
  const hex = (v?: string | null) => (/^#[0-9a-f]{6}$/i.test(text(v) ?? '') ? text(v) : undefined);
  const drawing = (p: CmsPicture | undefined) => { const src = text(p?.src); return src ? { src, alt: text(p?.alt) ?? client, width: p?.width || 1440, height: p?.height || 960 } : undefined; }; // as it was uploaded: nothing can make a drawing smaller
  const ground = hex(b?.ground), logo = drawing(b?.logo), mark = drawing(b?.mark), under = hex(b?.mark?.ground);
  if (!b || !ground || !logo) return undefined;
  return {
    ground, logo, pictorial: b.pictorial === true || undefined, full: b.full === true || undefined,
    mark: mark && under ? { picture: mark, ground: under } : undefined,
    colours: list(b.colours).flatMap((c) => (text(c.name) && hex(c.hex) ? [{ name: text(c.name)!, hex: hex(c.hex)! }] : [])).slice(0, 5),
    type: list(b.type).flatMap((t) => { const picture = drawing(t.picture), on = hex(t.ground); return text(t.family) && picture && on ? [{ family: text(t.family)!, note: text(t.note) ?? '', ground: on, picture }] : []; }).slice(0, 2),
    details: list(b.details).flatMap((d) => { const picture = drawing(d), on = hex(d.ground); return picture && on ? [{ picture, ground: on }] : []; }).slice(0, 6),
  };
}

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
    film: text(p.film),
    filmPhone: text(p.filmPhone),
    tour: text(p.tour),
    url: /^https?:\/\//i.test(text(p.url) ?? '') ? text(p.url) : undefined,
    tags: text(p.tags) ?? '',
    year: text(p.year),
    summary: text(p.summary) ?? '',
    services: text(p.services),
    duration: text(p.duration),
    body: tidy(list(p.body)).map(safeLinks),
    parts: toParts(p.parts, client),
    gallery: toPictures(p.gallery, client),
    ...(p.brand && { brand: toBrand(p.brand, client) }),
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
