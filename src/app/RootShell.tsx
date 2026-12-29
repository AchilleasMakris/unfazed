import type { Metadata, Viewport } from 'next';
import { Arrow } from '@/components/Button';
import { Footer } from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { Nav } from '@/components/Nav';
import { site, type Meta } from '@/content';
import { fonts } from '@/fonts';
import { Motion } from '@/motion/Motion';
import '@/styles/index.css';

// Runs before first paint. Styles that hide text until it reveals apply only when JS and motion are on.
// Old browsers and pages whose script does not arrive get the plain version, which is complete.
const flags = `(function(h){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!CSS.supports('height','100lvh'))return;h.classList.add('motion');addEventListener('error',function(e){if(e.target.tagName==='SCRIPT'&&!('ready' in h.dataset))h.classList.remove('motion')},true)})(document.documentElement)`;

export const viewport: Viewport = { themeColor: '#111318' };

// Without scripts everything that a button would open is open.
const open = `.services__body,.faq__answer{grid-template-rows:1fr!important;visibility:visible!important;opacity:1!important}.faq__icon{display:none!important}.services .services__words{position:static;visibility:visible;opacity:1;padding-top:.5rem}@media (max-width:809.98px){.nav__toggle{display:none!important}.nav__row .nav__links{display:flex!important;gap:1.125rem;padding-right:.5rem}.nav__side--end{flex:none}}@media (max-width:359.98px){.nav__logo .t-name{display:none}}`;

const home: Meta = {
  title: 'Unfazed | Web design and development studio, Larissa',
  description: 'Unfazed is a small web design and development studio in Larissa, Greece. We design and build every site from scratch.',
};

export const rootMetadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: home.title, template: `%s | ${site.name}` },
  description: home.description,
  applicationName: site.name,
  formatDetection: { telephone: false },
};

type Share = { url: string; alt: string; width?: number; height?: number };

/** Metadata for one page: title, address and the picture for shared links. */
export function pageMetadata(path: string, meta: Meta = home, image: Share = { url: '/og.png', width: 1200, height: 630, alt: 'Unfazed, web design and development' }): Metadata {
  return {
    title: meta === home ? { absolute: meta.title } : meta.title,
    description: meta.description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: site.name, locale: 'en_GB', url: path, title: meta.title, description: meta.description, images: [image] },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description, images: [image] },
  };
}

const studio = {
  '@type': 'ProfessionalService',
  name: site.name,
  url: site.url,
  email: site.email,
  description: home.description,
  foundingDate: site.founded,
  founder: { '@type': 'Person', name: site.founder },
  address: { '@type': 'PostalAddress', addressLocality: 'Larissa', addressCountry: 'GR' },
  areaServed: 'Worldwide',
  knowsLanguage: ['en', 'el'],
};

/** `alone`: a page that is not part of the site for Next, so every link on it loads a new document. */
export function RootShell({ children, alone }: { children: React.ReactNode; alone?: boolean }) {
  return (
    <html lang="en" className={fonts} data-alone={alone ? '' : undefined} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flags }} />
        <noscript><style dangerouslySetInnerHTML={{ __html: open }} /></noscript>
      </head>
      <body>
        <a className="skip-link t-label" href="#main">Skip to the content</a>
        <Nav />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <div id="curtain" aria-hidden="true"><div /></div>
        <div id="pointer" aria-hidden="true"><div><Arrow /></div></div>
        <JsonLd data={studio} />
        <Motion />
      </body>
    </html>
  );
}
