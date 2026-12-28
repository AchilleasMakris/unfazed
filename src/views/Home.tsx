import { Closing } from '@/components/Closing';
import { Faq } from '@/components/Faq';
import { Founder } from '@/components/Founder';
import { Process } from '@/components/Process';
import type { Lang } from '@/content';
import { getDict, getProjects } from '@/content/load';
import { Hero } from './home/Hero';
import { ServicesIndex } from './home/ServicesIndex';
import { Statement } from './home/Statement';
import { WorkStage } from './home/WorkStage';

export async function Home({ lang }: { lang: Lang }) {
  const [dict, projects] = await Promise.all([getDict(lang), getProjects()]);
  const names = projects.map(({ slug, client, corner }) => ({ slug, client, corner }));
  const sites = projects.map(({ slug, client, corner, focus, cover, video, copy }) => ({ slug, client, corner, focus, cover, video, sector: copy[lang].sector, summary: copy[lang].summary }));
  return (
    <>
      <Hero dict={{ lang, hero: dict.hero, nav: dict.nav }} projects={names} />
      <Statement dict={{ lang, statement: dict.statement }} />
      <WorkStage dict={{ lang, stage: dict.stage }} projects={sites} />
      <ServicesIndex dict={dict} />
      <Process process={dict.process} />
      <Founder dict={dict} />
      <Faq dict={dict} />
      <Closing dict={dict} />
    </>
  );
}
