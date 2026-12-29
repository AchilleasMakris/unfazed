import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PortableText, type PortableTextComponents } from 'next-sanity';
import { Back, More } from '@/components/Button';
import { Film } from '@/components/Film';
import { Finale } from '@/sections/Finale';
import { JsonLd } from '@/components/JsonLd';
import { OnMount } from '@/components/OnMount';
import { ProjectPicture } from '@/components/ProjectPicture';
import { Title } from '@/components/Title';
import { site } from '@/content';
import { getProject, getProjects } from '@/content/load';
import { Look } from '@/sections/Look';
import { NextProject } from '@/sections/NextProject';
import { Tour } from '@/sections/Tour';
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
  const { project: { slug, title, client, url, tags, year, duration, services, summary, body, parts, film }, next } = found;
  // The client and the kind of project stand under the title already.
  const facts = [['Services', services && tags.startsWith(services) ? null : services], ['Year', year], ['Duration', duration]].filter(([, value]) => value);

  return (
    <>
      <div>
        <header className="case">
          <Back href="/work">All work</Back>
          <OnMount className="t-h1" text={title} dot />
          <div className="case__line mount-block">
            <p><span className="t-h4">{client}</span><span className="t-body-l c-muted">{tags}</span></p>
            {url && <More href={url} away>Visit site</More>}
          </div>
          <div className="case__view mount-block">
            <ProjectPicture project={found.project} sizes="96vw" first />
            {film && <Film src={film} label={`${client} website in use`} over />}
          </div>
        </header>
        <div className="section grid">
          <div className="side story__side">
            <Title className="t-h2">Overview</Title>
            {facts.length > 0 && <dl className="facts">{facts.map(([name, value]) => <div key={name}><dt className="t-label c-muted">{name}</dt><dd className="t-body-l">{value}</dd></div>)}</dl>}
          </div>
          <div className="main story">
            <p className="t-lead">{summary}</p>
            <div className="prose t-body-l"><PortableText value={body} components={prose} /></div>
          </div>
        </div>
        <JsonLd data={{ '@type': 'CreativeWork', name: title, about: client, description: summary, url: `${site.url}/work/${slug}`, creator: { '@type': 'Organization', name: site.name, url: site.url } }} />
      </div>
      {parts.length > 0 && <Tour parts={parts} />}
      <Look project={found.project} />
      {next && <NextProject project={next} />}
      <Finale lines={['Your brand', 'is next']} long={11.4} />
    </>
  );
}
