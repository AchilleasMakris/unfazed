import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PortableText, type PortableTextComponents } from 'next-sanity';
import { ButtonFace } from '@/components/Button';
import { CallToAction } from '@/components/CallToAction';
import { Film } from '@/components/Film';
import { JsonLd } from '@/components/JsonLd';
import { OnMount } from '@/components/OnMount';
import { Screen } from '@/components/Screen';
import { coverSizes } from '@/components/sizes';
import { site } from '@/content';
import { getProject, getProjects } from '@/content/load';
import { pageMetadata } from '../../../RootShell';

type Props = PageProps<'/work/[slug]'>;

export const generateStaticParams = async () => (await getProjects()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getProject((await params).slug);
  if (!found) return { title: 'Page not found' };
  const { slug, client, title, summary, cover } = found.project;
  // Pictures from the CMS are cut to the size that shared links use.
  const image = cover.src.startsWith('http')
    ? { url: `${cover.src.split('?')[0]}?w=1200&h=630&fit=crop&fm=jpg&q=80`, width: 1200, height: 630, alt: cover.alt }
    : { url: cover.src, width: cover.width, height: cover.height, alt: cover.alt };
  return pageMetadata(`/work/${slug}`, { title: `${client}: ${title}`, description: summary }, image);
}

const prose: PortableTextComponents = {
  marks: {
    link: ({ value, children }) => {
      const href = String(value?.href ?? '');
      const away = /^https?:/.test(href);
      return <a className="deep-link" href={href} {...(away && { target: '_blank', rel: 'noopener' })}>{children}{away && <span className="sr-only"> (opens in a new tab)</span>}</a>;
    },
  },
};

export default async function Case({ params }: Props) {
  const found = await getProject((await params).slug);
  if (!found) notFound();
  const { project: { slug, title, client, url, tags, year, duration, services, cover, screen, phone, film, summary, body, gallery, colour }, next } = found;
  const facts = [['Client', client], ['Services', services], ['Year', year], ['Duration', duration]].filter(([, value]) => value);

  return (
    <>
      <article>
        <header className="case">
          <div className="case__top">
            <Link className="deep-link t-label" href="/work">← All work</Link>
            <p className="t-label c-muted">{tags}</p>
          </div>
          <OnMount className="case__title t-h1" text={title} y={60} each={0.06} duration={1} delay={0.15} />
          <dl className="case__facts">{facts.map(([name, value]) => <div key={name}><dt className="t-label c-muted">{name}</dt><dd className="t-body-l">{value}</dd></div>)}{url && <div className="case__visit"><dt className="sr-only">Website</dt><dd><a className="btn btn--blue" href={url} target="_blank" rel="noopener"><ButtonFace>Visit site</ButtonFace><span className="sr-only"> (opens in a new tab)</span></a></dd></div>}</dl>
        </header>
        <div className="case__cover"><div className="mount-cover"><Image src={cover.src} alt={cover.alt} fill preload data-drift quality={85} sizes={coverSizes(cover, [780, 520, 320])} /></div></div>
        <div className="story">
          <h2 className="story__label t-h5 c-accent">Overview</h2>
          <div className="story__text">
            <p className="t-lead" data-text="fade">{summary}</p>
            <div className="prose t-body-l"><PortableText value={body} components={prose} /></div>
          </div>
        </div>
        {screen && (
          <div className="screens" style={{ '--colour': colour } as CSSProperties}>
            <div className="screens__wide" data-move="30">
              {film
                ? <Film src={film} poster={getImageProps({ src: screen.src, alt: '', width: 1280, height: 800, quality: 85 }).props.src} label={`${client} website in use`} />
                : <Image src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} quality={85} sizes="(max-width: 809px) 92vw, 74vw" />}
            </div>
            {phone && <div className="screens__phone" data-move="90"><Image src={phone.src} alt={phone.alt} width={phone.width} height={phone.height} quality={85} sizes="(max-width: 809px) 46vw, 20vw" /></div>}
          </div>
        )}
        {gallery.length > 0 && (
          <div className="gallery">
            {gallery.map((g, i) => (
              <div key={i} className="gallery__image" data-open>
                <Image src={g.src} alt={g.alt} fill quality={85} sizes={i === 0 ? '(max-width: 1440px) 98vw, 1416px' : '(max-width: 809px) 96vw, (max-width: 1440px) 49vw, 702px'} />
              </div>
            ))}
          </div>
        )}
      </article>
      {next && (
        <Link className="next" href={`/work/${next.slug}`} data-corner={next.colour} data-bend>
          <Screen project={next} />
          <div className="window__plate">
            <p className="window__top t-label c-muted"><span>Next project</span><span>{next.client}</span></p>
            <h2 className="t-h4">{next.title}</h2>
            <p className="btn btn--blue"><ButtonFace>View project</ButtonFace></p>
          </div>
        </Link>
      )}
      <CallToAction first="Your brand" second="is next" />
      <JsonLd data={{ '@type': 'CreativeWork', name: title, about: client, description: summary, url: `${site.url}/work/${slug}`, creator: { '@type': 'Organization', name: site.name, url: site.url } }} />
    </>
  );
}
