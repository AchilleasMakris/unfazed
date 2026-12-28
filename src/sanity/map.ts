// Turns what the CMS returns into what the site uses. Greek falls back to English, field by field,
// and a project that is missing something essential is left out instead of breaking the page.
import type { Lang, Project, ProjectCopy } from '@/content/types';

type Both = Partial<Record<Lang, string | null>> | null | undefined;

export type CmsProject = {
  slug?: string | null; client?: string | null; url?: string | null; corner?: string | null; focus?: string | null;
  cover?: string | null; video?: string | null;
  gallery?: { src?: string | null; alt?: Both; width?: number | null; height?: number | null }[] | null;
  sector?: Both; title?: Both; summary?: Both; scope?: Both; business?: Both;
  does?: Both[] | null;
};

export type CmsSettings = {
  availability?: Partial<Record<Lang, string>> | null;
  slots?: Partial<Record<Lang, string>> | null;
  questions?: { question?: Both; answer?: Both }[] | null;
};

const pick = (v: Both, lang: Lang) => v?.[lang]?.trim() || v?.en?.trim() || v?.el?.trim() || '';

const copyFor = (p: CmsProject, lang: Lang): ProjectCopy => ({
  sector: pick(p.sector, lang),
  title: pick(p.title, lang),
  summary: pick(p.summary, lang),
  scope: pick(p.scope, lang),
  business: pick(p.business, lang),
  does: (p.does ?? []).map((d) => pick(d, lang)).filter(Boolean),
});

export function toProject(p: CmsProject | null): Project | null {
  if (!p?.slug || !p.client || !p.url || !p.cover || !URL.canParse(p.url)) return null;
  return {
    slug: p.slug,
    client: p.client,
    url: p.url,
    domain: new URL(p.url).hostname.replace(/^www\./, ''),
    corner: /^#[0-9a-f]{6}$/i.test(p.corner ?? '') ? p.corner! : '#8AA4FF',
    focus: p.focus ?? undefined,
    cover: p.cover,
    video: p.video ?? undefined,
    gallery: (p.gallery ?? []).flatMap((g) => (g.src ? [{ src: g.src, alt: { en: pick(g.alt, 'en'), el: pick(g.alt, 'el') }, width: g.width ?? 2400, height: g.height ?? 1550 }] : [])),
    copy: { en: copyFor(p, 'en'), el: copyFor(p, 'el') },
  };
}

export const toFaq = (rows: CmsSettings['questions'], lang: Lang) =>
  (rows ?? []).map((r) => ({ q: pick(r.question, lang), a: pick(r.answer, lang) })).filter((r) => r.q && r.a);
