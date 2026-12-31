import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import cat from '@/drawings/cat.svg';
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
      <PageHero title="Studio" drawing={{ src: cat, alt: 'A cat asleep on a keyboard', name: 'cat' }} text="Unfazed is a small team of designers and developers in Larissa, working with brands everywhere." />
      <section className="g manifesto">
        <div className="tile tile--free"><p className="x-lead" data-lines="">We believe the best brands are <strong>built to move.</strong> Strategy you can say in one breath, identities you can spot from across the street, and motion that makes every screen feel{'\u00a0'}<strong>alive.</strong></p></div>
      </section>
      <About founder />
      <section className="g rules" aria-labelledby="rules-title">
        <div className="tile tile--fit"><Title id="rules-title" className="x-l">Three rules we never break</Title></div>
        <ul className="rules__list">{RULES.map(([title, text]) => <li key={title} className="tile" data-rise=""><h3 className="x-s">{title}</h3><p className="x-xs c-muted">{text}</p></li>)}</ul>
      </section>
      <CallToAction first="Want to work" second="together?" />
    </>
  );
}
