'use client';
import { site } from '@/content/site';

const button = { font: 'inherit', fontWeight: 600, padding: '0.75rem 1.25rem', border: 0, borderRadius: '0.75rem', background: '#8aa4ff', color: '#111318', cursor: 'pointer' };

/** The last resort, when the menu or the footer breaks. The styles of the site are not here, so it brings its own. */
export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{ display: 'grid', placeContent: 'center', minHeight: '100vh', margin: 0, padding: '0 1.5rem', boxSizing: 'border-box', background: '#111318', color: '#f1f2f5', font: '1.0625rem/1.55 system-ui, sans-serif' }}>
        <title>Unfazed</title>
        <main style={{ maxWidth: '30rem' }}>
          <h1 style={{ margin: '0 0 0.75rem', fontSize: '2.25rem', lineHeight: 1.1 }}>This page did not load.</h1>
          <p style={{ margin: '0 0 1.5rem' }}>Please load it again, or write to us at <a href={`mailto:${site.email}`} style={{ color: '#8aa4ff' }}>{site.email}</a>.</p>
          <button type="button" style={button} onClick={() => location.reload()}>Load it again</button>
        </main>
      </body>
    </html>
  );
}
