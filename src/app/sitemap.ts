import type { MetadataRoute } from 'next';
import { site } from '@/content';
import { getProjects } from '@/content/load';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cases = (await getProjects()).map((p) => `/work/${p.slug}`);
  return ['/', '/work', ...cases, '/services', '/studio', '/contact', '/legal'].map((path) => ({ url: new URL(path, site.url).href }));
}
