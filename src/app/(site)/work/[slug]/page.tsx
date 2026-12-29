import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PortableText, type PortableTextComponents } from 'next-sanity';
import { CallToAction } from '@/components/CallToAction';
import { JsonLd } from '@/components/JsonLd';
import { OnMount } from '@/components/OnMount';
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
  const { project: { slug, title, client, tags, year, duration, services, cover, summary, body, gallery }, next } = found;
  const facts = [['Client', client], ['Services', services], ['Year', year], ['Duration', duration]].filter(([, value]) => value);

  return (
    <>
      <article>
        <header className="case">
          <div className="case__top">
            <Link className="deep-link t-label" href="/work">← All work</Link>
            <p className="t-label c-muted">[ Case study — {tags} ]</p>
          </div>
          <OnMount className="case__title t-h2" text={title} y={60} each={0.06} duration={1} delay={0.15} />
          <dl className="case__facts">{facts.map(([name, value]) => <div key={name}><dt className="t-label c-muted">{name}</dt><dd className="t-label-strong">{value}</dd></div>)}</dl>
        </header>
        <div className="case__cover"><div className="mount-cover"><Image src={cover.src} alt={cover.alt} fill preload quality={85} sizes={coverSizes(cover, [780, 520, 320])} /></div></div>
        <div className="story">
          <p className="story__label t-label"><span aria-hidden="true" />Overview</p>
          <div className="story__text">
            <p className="t-lead" data-text="fade" data-each="0.02">{summary}</p>
            <div className="prose t-body-l"><PortableText value={body} components={prose} /></div>
          </div>
        </div>
        {gallery.length > 0 && (
          <div className="gallery">
            {gallery.map((g, i) => (
              <div key={i} className="gallery__image" data-appear data-y="60" data-at="0.2" data-replay>
                <Image src={g.src} alt={g.alt} fill quality={85} sizes={i === 0 ? '(max-width: 1440px) 98vw, 1416px' : '(max-width: 809px) 96vw, (max-width: 1440px) 49vw, 702px'} />
              </div>
            ))}
          </div>
        )}
      </article>
      {next && (
        <div className="next">
          <Link className="next__card on-dark" href={`/work/${next.slug}`} data-corner={next.colour}>
            <span className="next__text"><span className="t-label">Next project →</span><span className="next__title">{next.title}</span></span>
            <span className="next__thumb"><Image src={next.cover.src} alt="" fill sizes="(max-width: 809px) 90vw, 312px" quality={85} /></span>
          </Link>
        </div>
      )}
      <CallToAction label="[ Start a project ]" first="Got a brand" second="like this?" />
      <JsonLd data={{ '@type': 'CreativeWork', name: title, about: client, description: summary, url: `${site.url}/work/${slug}`, creator: { '@type': 'Organization', name: site.name, url: site.url } }} />
    </>
  );
}
