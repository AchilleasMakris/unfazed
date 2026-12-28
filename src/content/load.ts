import 'server-only';
import { cmsReady, fetchCms } from '@/sanity/fetch';
import { projectsQuery, settingsQuery } from '@/sanity/queries';
import { toFaq, toProject, type CmsProject, type CmsSettings } from '@/sanity/map';
import { el } from './el';
import { en } from './en';
import { localProjects } from './projects';
import type { Dict, Lang, Project } from './types';

const dicts: Record<Lang, Dict> = { en, el };

/** The words that never come from the CMS. Safe to use for page titles. */
export const baseDict = (lang: Lang) => dicts[lang];

/** Projects in the order set in the CMS, or the ones in the code when no CMS is connected. */
export async function getProjects(): Promise<readonly Project[]> {
  if (!cmsReady) return localProjects;
  const rows = await fetchCms<CmsProject[] | null>(projectsQuery);
  const list = (rows ?? []).map(toProject).filter((p) => p !== null);
  return list.length ? list : localProjects;
}

export async function getProject(slug: string) {
  const all = await getProjects();
  const i = all.findIndex((p) => p.slug === slug);
  return i < 0 ? null : { project: all[i], next: all[(i + 1) % all.length] };
}

/** All copy for a language, with the parts that can be edited in the CMS filled in. */
export async function getDict(lang: Lang): Promise<Dict> {
  const base = dicts[lang];
  if (!cmsReady) return base;
  const settings = await fetchCms<CmsSettings | null>(settingsQuery);
  if (!settings) return base;
  const say = (v?: Partial<Record<Lang, string>> | null) => v?.[lang]?.trim() || v?.en?.trim() || '';
  const slots = say(settings.slots) || base.cta.availability;
  const questions = toFaq(settings.questions, lang);
  return {
    ...base,
    cta: { ...base.cta, availability: slots },
    contactPage: { ...base.contactPage, details: { ...base.contactPage.details, slots } },
    founder: { ...base.founder, availability: say(settings.availability) || base.founder.availability },
    faq: { ...base.faq, items: questions.length ? questions : base.faq.items },
  };
}
