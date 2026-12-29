import { CallToAction } from '@/components/CallToAction';
import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import { About } from '@/sections/About';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/studio', { title: 'Studio', description: 'Unfazed is a small team of designers and developers in Larissa, Greece. The people you meet are the people who do the work.' });

const rules = [
  ['Same people, start to finish', 'The people in the pitch are the people doing the work. No handoffs, no account layers.'],
  ['One idea, defended hard', 'Every project gets one idea we can explain in a sentence, and every decision is checked against it.'],
  ['Built to be handed over', 'Toolkits, templates and an editable Framer site, so your team can run the brand without us.'],
];

export default function Studio() {
  return (
    <>
      <PageHero title="Studio" meta={['Brand', 'Web', 'Motion']}><p className="t-body-l">Unfazed is a small team of designers and developers in Larissa, working with brands everywhere.</p></PageHero>
      <section className="manifesto">
        <p className="t-lead" data-text="fade">We believe the best brands are <strong>built to move.</strong> Strategy you can say in one breath, identities you can spot from across the street, and motion that makes every screen feel <strong>alive.</strong></p>
      </section>
      <About />
      <section className="rules" aria-labelledby="rules-title">
        <Title id="rules-title" className="t-h2">Three rules we never break</Title>
        <ol className="rules__list">
          {rules.map(([title, text], i) => <li key={title}><span className="t-h2 c-accent" aria-hidden="true">{i + 1}</span><h3 className="t-h4">{title}</h3><p className="t-body-l c-muted">{text}</p></li>)}
        </ol>
      </section>
      <CallToAction first="Want to work" second="together" />
    </>
  );
}
