import { Button } from '@/components/Button';
import { Road } from '@/components/Road';
import { closingRoad } from '@/content/roads';

/** The invitation that closes every page except the homepage. The path ends at its button. */
export function CallToAction({ first = 'Let’s work', second = 'together.' }: { first?: string; second?: string }) {
  return (
    <section className="g g--blue cta">
      <Road lays={closingRoad} />
      <h2 className="cta__title x-xl" data-lines=""><span>{first}</span> <span>{second}</span></h2>
      <div className="cta__go"><Button href="/contact" tone="ink">Start a project</Button></div>
    </section>
  );
}
