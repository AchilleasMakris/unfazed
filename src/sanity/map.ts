// Turns what the CMS returns into what the site uses. A project that is missing something essential
// is left out instead of breaking the page.
import type { PortableTextBlock } from 'next-sanity';
import type { Picture, Project, Settings } from '@/content/types';

type CmsPicture = { src?: string | null; alt?: string | null; width?: number | null; height?: number | null } | null;

export type CmsProject = {
  slug?: string | null; title?: string | null; client?: string | null; tags?: string | null; year?: string | null;
  cover?: CmsPicture; span?: number | null; summary?: string | null; services?: string | null; duration?: string | null;
  body?: PortableTextBlock[] | null; gallery?: CmsPicture[] | null; colour?: string | null;
};

export type CmsSettings = {
  availability?: string | null;
  slots?: string | null;
  questions?: { question?: string | null; answer?: string | null }[] | null;
};

const text = (v?: string | null) => v?.trim() || undefined;

const toPicture = (p: CmsPicture | undefined, alt: string): Picture | null =>
  (p?.src ? { src: p.src, alt: text(p.alt) ?? alt, width: p.width ?? 2400, height: p.height ?? 1550 } : null);

const SAFE_LINK = /^(https?|mailto):/i;

/** A link that does not go to a web page or an email address becomes plain text. */
function safeLinks(block: PortableTextBlock): PortableTextBlock {
  const bad = (block.markDefs ?? []).filter((m) => m._type === 'link' && !SAFE_LINK.test(String(m.href))).map((m) => m._key);
  if (!bad.length) return block;
  const keep = (key: string) => !bad.includes(key);
  return {
    ...block,
    markDefs: block.markDefs?.filter((m) => keep(m._key)),
    children: block.children.map((c) => (Array.isArray(c.marks) ? { ...c, marks: c.marks.filter(keep) } : c)),
  };
}

export function toProject(p: CmsProject | null): Project | null {
  const slug = text(p?.slug), title = text(p?.title), client = text(p?.client);
  const cover = toPicture(p?.cover, client ?? '');
  if (!p || !slug || !title || !client || !cover) return null;
  return {
    slug, title, client, cover,
    tags: text(p.tags) ?? '',
    year: text(p.year),
    span: Math.min(12, Math.max(1, Math.round(p.span ?? 6))),
    summary: text(p.summary) ?? '',
    services: text(p.services),
    duration: text(p.duration),
    body: (p.body ?? []).map(safeLinks),
    gallery: (p.gallery ?? []).map((g) => toPicture(g, client)).filter((g) => g !== null),
    colour: /^#[0-9a-f]{6}$/i.test(p.colour ?? '') ? p.colour! : undefined,
  };
}

export function toSettings(s: CmsSettings | null, fallback: Settings): Settings {
  const questions = (s?.questions ?? []).flatMap((r) => (text(r.question) && text(r.answer) ? [{ q: text(r.question)!, a: text(r.answer)! }] : []));
  return {
    availability: text(s?.availability) ?? fallback.availability,
    slots: text(s?.slots) ?? fallback.slots,
    questions: questions.length ? questions : fallback.questions,
  };
}
