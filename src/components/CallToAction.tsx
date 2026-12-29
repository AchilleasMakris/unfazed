import { Button } from './Button';

/** The large invitation that closes most pages. */
export function CallToAction({ label = '[ Got a brief? ]', first = 'Let’s work', second = 'together.' }: { label?: string; first?: string; second?: string }) {
  return (
    <section className="cta on-dark">
      <div className="cta__inner">
        <p className="t-label c-subtle">{label}</p>
        <h2 className="cta__title t-display-caps">
          <span className="c-cream" data-text="rise">{first}</span> <span className="c-blue" data-text="rise" data-delay="0.2">{second}</span>
        </h2>
        <Button href="/contact">Start a project</Button>
      </div>
    </section>
  );
}
