import { el } from './el';
import { en } from './en';
import type { Dict, Lang } from './types';

export * from './types';
export { projects, projectBySlug, nextProject } from './projects';
export { site } from './site';

const dicts: Record<Lang, Dict> = { en, el };
export const getDict = (lang: Lang) => dicts[lang];

/** Paths are the same in both languages. Greek lives under /el. */
export const href = (lang: Lang, path = '/') => (lang === 'el' ? `/el${path === '/' ? '' : path}` : path);
