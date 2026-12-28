import type { MetadataRoute } from 'next';
import { href, site } from '@/content';
import { getProjects } from '@/content/load';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const paths = ['/', '/work', ...projects.map((p) => `/work/${p.slug}`), '/services', '/studio', '/contact', '/legal'];
  const at = (lang: 'en' | 'el', path: string) => new URL(href(lang, path), site.url).href;
  return paths.flatMap((path) => {
    const languages = { en: at('en', path), el: at('el', path), 'x-default': at('en', path) };
    return [{ url: languages.en, alternates: { languages } }, { url: languages.el, alternates: { languages } }];
  });
}
