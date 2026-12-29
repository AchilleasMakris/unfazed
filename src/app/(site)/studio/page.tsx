import { CallToAction } from '@/components/CallToAction';
import { PageHero } from '@/components/PageHero';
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
      <PageHero label="[ About us — est. 2026 ]" title="Unfazed" intro="A small team of designers and developers in Larissa, working with brands everywhere." meta={['Brand', 'Web', 'Motion', '(Scroll ↓)']} />
      <section className="manifesto">
        <p className="t-lead-xl" data-text="fade">We believe the best brands are <strong>built to move.</strong> Strategy you can say in one breath, identities you can spot from across the street, and motion that makes every screen feel <strong>alive.</strong></p>
      </section>
      <About label="[ About us ]" stat={false} />
      <section className="rules" aria-labelledby="rules-title">
        <div className="rules__head">
          <p className="t-label c-muted">[ How we work ]</p>
          <h2 id="rules-title" className="t-h2" data-text="rise" data-y="48" data-each="0.06">Three rules we never break<span className="c-deep">.</span></h2>
        </div>
        <ol className="rules__list">
          {rules.map(([title, text], i) => <li key={title}><p className="t-label c-muted" aria-hidden="true">(0{i + 1})</p><h3 className="t-h6">{title}</h3><p className="t-caption">{text}</p></li>)}
        </ol>
      </section>
      <CallToAction first="Want to work" second="together?" />
    </>
  );
}
