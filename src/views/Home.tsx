import { Closing } from '@/components/Closing';
import { Faq } from '@/components/Faq';
import { Founder } from '@/components/Founder';
import { Process } from '@/components/Process';
import { getDict, type Lang } from '@/content';
import { Hero } from './home/Hero';
import { ServicesIndex } from './home/ServicesIndex';
import { Statement } from './home/Statement';
import { WorkStage } from './home/WorkStage';

export function Home({ lang }: { lang: Lang }) {
  const dict = getDict(lang);
  return (
    <>
      <Hero dict={{ lang, hero: dict.hero, nav: dict.nav }} />
      <Statement dict={{ lang, statement: dict.statement }} />
      <WorkStage dict={{ lang, stage: dict.stage }} />
      <ServicesIndex dict={dict} />
      <Process process={dict.process} />
      <Founder dict={dict} />
      <Faq dict={dict} />
      <Closing dict={dict} />
    </>
  );
}
