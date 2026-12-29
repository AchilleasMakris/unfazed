import 'server-only';
import { cmsReady, fetchCms } from '@/sanity/fetch';
import { toProjects, toSettings, type CmsProject, type CmsSettings } from '@/sanity/map';
import { projectsQuery, settingsQuery } from '@/sanity/queries';
import { localProjects } from './projects';
import { localSettings } from './settings';
import type { Project, Settings } from './types';

/** Projects from the CMS, or the ones in the code when no CMS is connected. */
export async function getProjects(): Promise<readonly Project[]> {
  if (!cmsReady) return localProjects;
  const list = toProjects(await fetchCms<CmsProject[] | null>(projectsQuery));
  return list.length ? list : localProjects;
}

/** A project and the one that follows it. After the last one comes the first. */
export async function getProject(slug: string) {
  const all = await getProjects();
  const i = all.findIndex((p) => p.slug === slug);
  return i < 0 ? null : { project: all[i], next: all.length > 1 ? all[(i + 1) % all.length] : null };
}

/** Availability, questions and answers. */
export async function getSettings(): Promise<Settings> {
  if (!cmsReady) return localSettings;
  return toSettings(await fetchCms<CmsSettings | null>(settingsQuery), localSettings);
}
