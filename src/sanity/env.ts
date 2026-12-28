// The project id and dataset are public. They only say where the published content lives.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '';
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production';
export const apiVersion = '2026-12-01';
export const cmsReady = projectId !== '';
export const CMS_TAG = 'cms';
