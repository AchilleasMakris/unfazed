import 'server-only';
import { createClient } from 'next-sanity';
import { apiVersion, CMS_TAG, cmsReady, dataset, projectId } from './env';

export { cmsReady };

const client = cmsReady ? createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: 'published' }) : null;

/** Published content, cached. It refreshes every minute, or at once when the webhook is set up. */
export async function fetchCms<T>(query: string): Promise<T | null> {
  if (!client) return null;
  try {
    return await client.fetch<T>(query, {}, { next: { revalidate: 60, tags: [CMS_TAG] } });
  } catch (error) {
    // While building, a broken connection should be seen. On the live site, the last good page stays up.
    console.error('Sanity could not be reached:', error);
    throw error;
  }
}
