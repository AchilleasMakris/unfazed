import { notFound } from 'next/navigation';
import { cmsReady } from '@/sanity/env';
import { Studio } from './Studio';

export { metadata, viewport } from 'next-sanity/studio';
export const dynamic = 'force-static';

export function generateStaticParams() {
  return [{ tool: [] }];
}

export default function Page() {
  if (cmsReady) return <Studio />;
  if (process.env.NODE_ENV === 'production') notFound(); // visitors need no setup steps
  return (
    <main style={{ maxWidth: '34rem', margin: '18vh auto', padding: '0 1.5rem', font: '1.0625rem/1.55 system-ui, sans-serif' }}>
      <h1 style={{ fontSize: '1.75rem', lineHeight: 1.2, margin: '0 0 1rem' }}>The editor is not connected yet</h1>
      <p>The site is using the content that ships with the code. To edit it here, connect a Sanity project: the steps are in the README, under “Content”.</p>
    </main>
  );
}
