import { Button } from './Button';

/** The large blue invitation that closes most pages. Its corner straightens from the bend of the symbol. */
export function CallToAction({ first = 'Let’s work', second = 'together' }: { first?: string; second?: string }) {
  return (
    <section className="cta on-blue" data-bend>
      <h2 className="cta__title t-display"><span data-text="rise">{first}</span> <span data-text="rise" data-delay="0.12">{second}<span className="c-accent">.</span></span></h2>
      <div className="cta__side">
        <p className="t-body-l">Tell us what you are building. We reply within one working day with next steps, timing and a first estimate.</p>
        <Button href="/contact" tone="dark">Start a project</Button>
      </div>
    </section>
  );
}
