import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import { site } from '@/content/site';
import { About } from '@/sections/About';
import { CallToAction } from '@/sections/CallToAction';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/studio', { title: 'The studio in Larissa, Greece', description: 'Unfazed is a small team of designers and developers in Larissa, Greece. The people you meet are the people who do the work.' });

const RULES = [
  ['Same people, start to finish', 'The people in the pitch are the people doing the work. No handoffs, no account layers.'],
  ['One idea, defended hard', 'Every project gets one idea we can explain in a sentence, and every decision is checked against it.'],
  ['Built to be handed over', 'Toolkits, templates and an editable Framer site, so your team can run the brand without us.'],
] as const;

export default function Studio() {
  return (
    <>
      <PageHero label="[ About us ]" title="Studio" meta={[site.place, `Since ${site.founded}`]}><p className="t-body-l">Unfazed is a small team of designers and developers in Larissa, working with brands everywhere.</p></PageHero>
      <section className="section manifesto">
        <p className="t-h4" data-lines="">We believe the best brands are <strong>built to move.</strong> Strategy you can say in one breath, identities you can spot from across the street, and motion that makes every screen feel <strong>alive.</strong></p>
      </section>
      <About number={false} />
      <section className="section rules" aria-labelledby="rules-title">
        <div className="stack"><p className="t-label c-muted">[ How we work ]</p><Title id="rules-title" className="t-h2">Three rules we never break</Title></div>
        <ul className="rules__list">{RULES.map(([title, text]) => <li key={title} data-rise=""><h3 className="t-h6">{title}</h3><p className="t-body c-muted">{text}</p></li>)}</ul>
      </section>
      <CallToAction label="[ Your brand next? ]" first="Want to work" second="together?" />
    </>
  );
}
