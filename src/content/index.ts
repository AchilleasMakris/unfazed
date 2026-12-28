import type { Lang } from './types';

export * from './types';
export { site } from './site';
export { inkOn } from './ink';

/** Paths are the same in both languages. Greek lives under /el. */
export const href = (lang: Lang, path = '/') => (lang === 'el' ? `/el${path === '/' ? '' : path}` : path);
