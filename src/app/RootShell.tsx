import type { Metadata, Viewport } from 'next';
import { Footer } from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { Nav } from '@/components/Nav';
import { Opening } from '@/components/Opening';
import { site, type Meta } from '@/content';
import { brandOf } from '@/content/brands';
import { getProjects } from '@/content/load';
import { fonts } from '@/fonts';
import { Motion } from '@/motion/Motion';
import '@/styles/index.css';

// Runs before first paint. Styles that hide text until it reveals apply only when JS and motion are on.
// Old browsers and pages whose script does not arrive get the plain version, which is complete.
// A cell is an equal part of the window (grid.css). The real width, because 100vw counts the scroll bar too, and how many whole cells
// the opening is high. A phone has a margin of 16px at both sides (--gutter). The scroll bar comes after this script has run, and tells nobody but the observer. A phone changes its height as its bars come and go: only a new width counts there.
const measure = `(function(h){var w=0,q=function(s){return matchMedia(s).matches},g=function(){var n=h.clientWidth;if(n===w&&q('(hover: none)'))return;w=n;var c=q('(min-width: 144em)')?24:q('(min-width: 75em)')?18:q('(min-width: 37.5em)')?12:6;h.style.setProperty('--w',w+'px');h.style.setProperty('--rows',Math.max(c===6?12:c===12?9:8,Math.min(c===12?16:12,Math.floor(innerHeight/((w-(c===6?32:0))/c)))))};g();addEventListener('resize',g);new ResizeObserver(function(){if(h.clientWidth!==w)g()}).observe(h)})(document.documentElement);`;
// The first page of a tab begins with the opening (engine/opening.ts). It counts to 90 while the page loads, and the last part belongs to the
// engine. If that does not come, the opening leaves by itself. An address with ?opening shows it again.
const opening = `try{if('alone' in h.dataset||sessionStorage.opened&&!/[?&]opening/.test(location.search))return;sessionStorage.opened=1}catch(e){return}var t=performance.now(),q=function(m){return matchMedia('(min-width: '+m+'em)').matches},c=q(144)?24:q(75)?18:q(37.5)?12:6,r=Math.max(4,Math.floor(innerHeight/((h.clientWidth-(c===6?32:0))/c)));h.classList.add('is-opening','with-opening');h.style.setProperty('--row',r-1);h.style.setProperty('--middle',Math.floor((r-2)/2));h.dataset.opening=setTimeout(function(){h.classList.remove('is-opening')},7000);(function go(){var o=document.getElementById('opening');if(isNaN(h.dataset.opening)||!h.classList.contains('is-opening'))return;if(o){var p=0.9*(1-Math.exp((t-performance.now())/750));o.style.setProperty('--n',Math.floor(p*c));o.querySelector('.opening__number').textContent=Math.round(p*100)}requestAnimationFrame(go)})()`;
const flags = `${measure}(function(h){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!CSS.supports('height','100lvh'))return;h.classList.add('motion');addEventListener('error',function(e){if(e.target.tagName==='SCRIPT'&&!('ready' in h.dataset))h.classList.remove('motion')},true);${opening}})(document.documentElement)`;

// Counts visits without cookies. See README, "Visits".
const counter = process.env.NEXT_PUBLIC_CLOUDFLARE_ANALYTICS;

export const viewport: Viewport = { themeColor: '#111318', colorScheme: 'dark' };

// Without scripts everything that a button would open is open.
const open = `.faq__answer{grid-template-rows:1fr!important;opacity:1!important}.faq__icon,.steps__arrow,.nav__toggle{display:none!important}.nav__plain{display:flex!important}@media (max-width:809.98px){.nav__end,.nav__name{display:none!important}.nav__logo{flex:none!important}.nav__plain{flex:1;margin:0}.nav__plain>li{flex:1}.nav__plain .nav__link{width:100%!important}}`;

const home: Meta = {
  title: 'Unfazed | Web design and development studio, Larissa',
  description: 'Unfazed is a web design and development studio in Larissa, Greece. Every website is designed and coded from scratch, at a fixed price agreed in advance.',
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
export async function RootShell({ children, alone }: { children: React.ReactNode; alone?: boolean }) {
  const work = (await getProjects()).map(({ slug, client, brand = brandOf(slug) }) => ({ slug, client, ground: brand?.ground, logo: brand?.logo, pictorial: brand?.pictorial }));
  return (
    <html lang="en" className={fonts} data-alone={alone ? '' : undefined} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flags }} />
        <noscript><style dangerouslySetInnerHTML={{ __html: open }} /></noscript>
      </head>
      <body>
        <Opening />
        <a className="skip-link t-label" href="#main">Skip to the content</a>
        <Nav work={work} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <canvas id="curtain" aria-hidden="true" />
        <JsonLd data={studio} />
        <Motion />
        {counter && <script type="module" async src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: counter })} />}
      </body>
    </html>
  );
}
