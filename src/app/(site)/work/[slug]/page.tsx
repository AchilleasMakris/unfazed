import type { Metadata } from 'next';
import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PortableText, type PortableTextComponents } from 'next-sanity';
import { Button } from '@/components/Button';
import { Film } from '@/components/Film';
import { JsonLd } from '@/components/JsonLd';
import { OnMount } from '@/components/OnMount';
import { site } from '@/content';
import { getProject, getProjects } from '@/content/load';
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
  const { project: { slug, title, client, url, tags, year, duration, services, summary, body, cover, screen, phone, parts, film, tour, gallery, arrange }, next } = found;
  const facts = [['Client', client], ['Project', tags], ['Services', services && tags.startsWith(services) ? null : services], ['Year', year], ['Duration', duration]].filter(([, value]) => value);
  const moving = tour ?? film;

  return (
    <>
      <header className="section case">
        <p className="mount-block"><Link className="text-link t-label" href="/work">← All work</Link></p>
        <OnMount className="t-h2" text={title} dot />
        <div className="case__line mount-block">
          <dl>{facts.map(([name, value]) => <div key={name}><dt className="t-label c-muted">{name}</dt><dd className="t-body">{value}</dd></div>)}</dl>
          {url && <Button href={url} away>Visit site</Button>}
        </div>
      </header>
      <div className="wrap mount-block"><div className="case__cover"><Image src={cover.src} alt={cover.alt} fill preload quality={85} sizes="98vw" /></div></div>
      <section className="section story" aria-label="Overview">
        <h2 className="story__label t-label"><span className="dot" />Overview</h2>
        <div className="story__text">
          <p className="t-lead">{summary}</p>
          <div className="prose t-body-l"><PortableText value={body} components={prose} /></div>
        </div>
      </section>
      {moving && <div className="wrap"><Film src={moving} poster={getImageProps({ src: (screen ?? cover).src, alt: '', width: 1440, height: 900, quality: 85 }).props.src} label={`${client} website in use`} /></div>}
      {parts.length > 0 && <Parts parts={parts} />}
      <Phones parts={parts} phone={phone} />
      {gallery.length > 0 && <Gallery gallery={gallery} arrange={arrange} />}
      {next && (
        <div className="wrap next" data-rise="">
          <Link className="next__card panel" href={`/work/${next.slug}`}>
            <span className="stack"><span className="t-label c-blue">Next project</span><span className="t-h2">{next.title}</span><span className="t-body-l c-muted">{next.client}</span></span>
            <span className="next__picture"><Image src={next.cover.src} alt="" fill sizes="(max-width: 809px) 92vw, 30vw" quality={85} /></span>
          </Link>
        </div>
      )}
      <CallToAction label="[ Start a project ]" first="Got a brand" second="like this?" />
      <JsonLd data={{ '@type': 'CreativeWork', name: title, about: client, description: summary, url: `${site.url}/work/${slug}`, creator: { '@type': 'Organization', name: site.name, url: site.url } }} />
    </>
  );
}
