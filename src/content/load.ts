import 'server-only';
import { cmsReady, fetchCms } from '@/sanity/fetch';
import { toProject, toSettings, type CmsProject, type CmsSettings } from '@/sanity/map';
import { projectsQuery, settingsQuery } from '@/sanity/queries';
import { localProjects } from './projects';
import { localSettings } from './settings';
import type { Project, Settings } from './types';

/** Projects in the order set in the CMS, or the ones in the code when no CMS is connected. */
export async function getProjects(): Promise<readonly Project[]> {
  if (!cmsReady) return localProjects;
  const rows = await fetchCms<CmsProject[] | null>(projectsQuery);
  const list = (rows ?? []).map(toProject).filter((p) => p !== null);
  return list.length ? list : localProjects;
}

/** A project and the one that follows it. The last one has none. */
export async function getProject(slug: string) {
  const all = await getProjects();
  const i = all.findIndex((p) => p.slug === slug);
  return i < 0 ? null : { project: all[i], next: all[i + 1] ?? null };
}

/** Availability, questions and answers. */
export async function getSettings(): Promise<Settings> {
  if (!cmsReady) return localSettings;
  return toSettings(await fetchCms<CmsSettings | null>(settingsQuery), localSettings);
}
