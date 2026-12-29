import { Title } from '@/components/Title';

const RULES = [
  ['Same people, start to finish', 'The people in the pitch are the people doing the work. No handoffs, no account layers.'],
  ['One idea, defended hard', 'Every project gets one idea we can explain in a sentence, and every decision is checked against it.'],
  ['Built to be handed over', 'Toolkits, templates and an editable Framer site, so your team can run the brand without us.'],
] as const;

/** The three rules of the studio, side by side. */
export function Rules() {
  return (
    <section className="section on-light" aria-labelledby="rules-title">
      <div className="section__head"><Title id="rules-title" className="t-h2">Three rules we never break</Title></div>
      <ol className="steps steps--three">
        {RULES.map(([title, text]) => <li key={title} className="step"><h3 className="step__name t-h4">{title}</h3><p className="step__text t-body-l c-muted">{text}</p></li>)}
      </ol>
    </section>
  );
}
