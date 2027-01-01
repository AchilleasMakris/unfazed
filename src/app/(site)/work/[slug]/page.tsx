import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PortableText, type PortableTextComponents } from 'next-sanity';
import { Arrow, Button } from '@/components/Button';
import { Film } from '@/components/Film';
import { HoverFilm } from '@/components/HoverFilm';
import { hang, keepEnd, keepHyphens } from '@/components/hang';
import { JsonLd } from '@/components/JsonLd';
import { OnMount } from '@/components/OnMount';
import { Room } from '@/components/Room';
import { site } from '@/content';
import { brandOf } from '@/content/brands';
import { laptopOf } from '@/content/laptops';
import { getProject, getProjects } from '@/content/load';
import { Board } from '@/sections/Board';
import { CallToAction } from '@/sections/CallToAction';
import { Gallery } from '@/sections/Gallery';
import { Parts } from '@/sections/Parts';
import { Phones } from '@/sections/Phones';
import { pageMetadata } from '../../../RootShell';

type Props = PageProps<'/work/[slug]'>;

export const generateStaticParams = async () => (await getProjects()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getProject((await params).slug);
  if (!found) return { title: 'Page not found' };
  const { slug, client, title, summary, cover } = found.project;
  // Shared links use a small piece of the cover: Sanity cuts it, and the projects in the code have one ready.
  const image = cover.src.startsWith('http')
    ? { url: `${cover.src.split('?')[0]}?w=1200&h=630&fit=crop&fm=jpg&q=80`, width: 1200, height: 630, alt: cover.alt }
    : { url: `/work/${slug}/share.jpg`, width: 1200, height: 630, alt: cover.alt };
  return pageMetadata(`/work/${slug}`, { title: `${client}: ${title}`, description: summary }, image);
}

const prose: PortableTextComponents = {
  marks: {
    link: ({ value, children }) => {
      const href = String(value?.href ?? '');
      const away = /^https?:/.test(href);
      return <a className="text-link" href={href} {...(away && { target: '_blank', rel: 'noopener' })}>{children}{away && <span className="sr-only"> (opens in a new tab)</span>}</a>;
    },
  },
};

export default async function Case({ params }: Props) {
  const found = await getProject((await params).slug);
  if (!found) notFound();
  const { project: { slug, title, client, url, tags, year, duration, services, summary, body, cover, screen, phone, parts, film, filmPhone, tour, gallery, arrange, brand = brandOf(slug) }, next } = found;
  const facts = [['Client', client], ['Project', tags], ['Services', services && tags.startsWith(services) ? null : services], ['Year', year], ['Duration', duration]].filter(([, value]) => value);
  const moving = tour ?? film;
  const laptop = next && laptopOf(next.slug, next.cover);

  return (
    <>
      <header className="g case">
        <div className="tile tile--fit mount-block"><p className="x-xs"><Link className="text-link" href="/work"><svg className="text-link__back" viewBox="0 0 12 12" aria-hidden="true"><path d="M11 6H1.5M5.5 2l-4 4 4 4" /></svg>All work</Link></p></div>
        <div className="tile tile--fit"><OnMount className="x-xl" text={title} dot /></div>
        <div className="case__line mount-block">
          <dl>{facts.map(([name, value]) => <div key={name} className="tile tile--free"><dt className="t-label c-muted">{name}</dt><dd className="x-xs">{value}</dd></div>)}</dl>
          {url && <Button href={url} tone="cream" away>Visit site</Button>}
        </div>
      </header>
      <div className="case__cover turned mount-block"><Room><Image src={cover.src} alt={cover.alt} fill preload quality={85} sizes="100vw" /></Room></div>
      <section className="g story" aria-label="Overview">
        <div className="tile tile--free story__label"><h2 className="x-xs c-muted">Overview</h2></div>
        <div className="tile tile--free">
          <p className="x-lead" data-lines="">{keepHyphens(summary)}</p>
          <div className="prose x-xs"><PortableText value={body} components={prose} /></div>
        </div>
      </section>
      {moving && <Film src={moving} poster={(screen ?? cover).src} phone={filmPhone && phone ? { src: filmPhone, poster: phone.src } : undefined} label={`${client} website in use`} />}
      {brand && <Board brand={brand} client={client} />}
      {parts.length > 0 && <Parts parts={parts} />}
      <Phones parts={parts} phone={phone} />
      {gallery.length > 0 && <Gallery gallery={gallery} arrange={arrange} />}
      {next && (
        <div className="g next">
          <Link className="next__card" href={`/work/${next.slug}`}>
            <span className="tile next__text"><span className="x-xs c-blue">Next project</span><span className="x-l" style={hang(next.client)}>{keepEnd(next.client)}</span><span className="x-xs c-muted">{next.title}</span></span>
            <span className="next__picture turned"><Room><Image src={next.cover.src} alt="" fill sizes="(max-width: 809px) 92vw, 45vw" quality={85} />{laptop && <HoverFilm of=".next__card" laptop={laptop} />}</Room><span className="card__tile" aria-hidden="true"><Arrow /></span></span>
          </Link>
        </div>
      )}
      <CallToAction first="The next one" second="is yours." />
      <JsonLd data={{ '@type': 'CreativeWork', name: title, about: client, description: summary, url: `${site.url}/work/${slug}`, creator: { '@type': 'Organization', name: site.name, url: site.url } }} />
    </>
  );
}
