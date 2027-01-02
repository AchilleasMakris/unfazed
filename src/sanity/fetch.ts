import 'server-only';
import { createClient } from 'next-sanity';
import { apiVersion, cmsReady, dataset, projectId } from './env';

export { cmsReady };

const client = cmsReady ? createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: 'published' }) : null;

/** Published content, as it is when the site is built. Sanity starts a new build after each change (CMS.md). */
export async function fetchCms<T>(query: string): Promise<T | null> {
  if (!client) return null;
  try {
    return await client.fetch<T>(query, {}, { cache: 'force-cache' });
  } catch (error) {
    // The build stops, and the site keeps its last version.
    console.error('Sanity could not be reached:', error);
    throw error;
  }
}
