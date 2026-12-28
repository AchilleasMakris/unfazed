import type { Metadata } from 'next';
import type { Lang } from '@/content';
import { getProject, getProjects } from '@/content/load';
import { pageMetadata } from './RootShell';

export const caseParams = async () => (await getProjects()).map(({ slug }) => ({ slug }));

export async function caseMetadata(lang: Lang, params: Promise<{ slug: string }>): Promise<Metadata> {
  const found = await getProject((await params).slug);
  if (!found) return {};
  const { client, copy, cover, slug } = found.project;
  return pageMetadata(lang, `/work/${slug}`, { title: `${client}, ${copy[lang].sector}`, description: copy[lang].summary }, { image: { url: cover, alt: client } });
}
