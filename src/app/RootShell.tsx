import type { Metadata, Viewport } from 'next';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { href, site, type Lang, type Meta } from '@/content';
import { baseDict, getDict } from '@/content/load';
import { Motion } from '@/motion/Motion';
import { display, text } from './fonts';
import '@/styles/index.css';

// Runs before first paint. Styles that hide text until it reveals apply only when JS and motion are on.
const flags = `(function(h){h.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)h.add('motion')})(document.documentElement.classList)`;

export const viewport: Viewport = { themeColor: '#111318', colorScheme: 'dark light' };

export function rootMetadata(lang: Lang): Metadata {
  const { meta } = baseDict(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: meta.home.title, template: `%s | ${site.name}` },
    description: meta.home.description,
    applicationName: site.name,
    openGraph: { type: 'website', siteName: site.name, locale: lang === 'el' ? 'el_GR' : 'en_GB' },
    twitter: { card: 'summary_large_image' },
    formatDetection: { telephone: false },
  };
}

type Extra = { absolute?: boolean; image?: { url: string; alt: string; width?: number; height?: number } };

/** Per-page metadata with the canonical address and its twin in the other language. */
export function pageMetadata(lang: Lang, path: string, meta: Meta, { absolute = false, image }: Extra = {}): Metadata {
  const share = image ?? { url: `/og-${lang}.png`, width: 1200, height: 630, alt: baseDict(lang).hero.title.join(' ') };
  return {
    title: absolute ? { absolute: meta.title } : meta.title,
    description: meta.description,
    alternates: {
      canonical: href(lang, path),
      languages: { en: href('en', path), el: href('el', path), 'x-default': href('en', path) },
    },
    openGraph: { type: 'website', siteName: site.name, locale: lang === 'el' ? 'el_GR' : 'en_GB', url: href(lang, path), title: meta.title, description: meta.description, images: [share] },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description, images: [share] },
  };
}

export async function RootShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const dict = await getDict(lang);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    url: site.url,
    email: site.email,
    description: dict.meta.home.description,
    foundingDate: site.founded,
    founder: { '@type': 'Person', name: site.founder },
    address: { '@type': 'PostalAddress', addressLocality: 'Larissa', addressCountry: 'GR' },
    areaServed: 'Worldwide',
    knowsLanguage: ['en', 'el'],
  };
  return (
    <html lang={lang} className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flags }} />
      </head>
      <body data-theme="night">
        <a className="skip-link" href="#main">{dict.skip}</a>
        <Header dict={{ lang, nav: dict.nav, cta: dict.cta }} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer dict={dict} />
        <div id="curtain" aria-hidden="true">
          <svg>
            <path fill="var(--corner)" fillRule="evenodd" />
            <path fill="var(--night-2)" fillRule="evenodd" />
            <path fill="var(--night)" fillRule="evenodd" />
          </svg>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <Motion />
      </body>
    </html>
  );
}
