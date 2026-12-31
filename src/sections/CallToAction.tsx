import { Button } from '@/components/Button';
import { hang } from '@/components/hang';
import { Mountain } from './Mountain';

/** The invitation that closes every page except the homepage, above the mountain. */
export function CallToAction({ first = 'Your site is next.', second = 'Let’s plan it.' }: { first?: string; second?: string }) {
  return (
    <section className="g end">
      <div className="tile tile--fit"><h2 className="end__title x-xl" style={hang(first)} data-lines=""><span>{first}</span> <span>{second}</span></h2></div>
      <div className="end__foot"><Button href="/contact">Start a project</Button></div>
      <Mountain alt="A mountain that stands still while the clouds pass" />
    </section>
  );
}
