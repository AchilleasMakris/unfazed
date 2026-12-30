import { Button } from '@/components/Button';

/** The large invitation that closes most pages. */
export function CallToAction({ label = '[ Got a brief? ]', first = 'Let’s work', second = 'together.' }: { label?: string; first?: string; second?: string }) {
  return (
    <section className="cta">
      <p className="t-label c-muted">{label}</p>
      <h2 className="cta__title" data-lines=""><span>{first}</span> <span className="c-blue">{second}</span></h2>
      <Button href="/contact">Start a project</Button>
    </section>
  );
}
