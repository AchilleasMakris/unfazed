import { Button } from './Button';
import { PageHero } from './PageHero';

export function NotFound() {
  return (
    <section className="lost on-blue">
      <PageHero title="404">
        <p className="t-body-l">This page does not exist or has moved.</p>
        <Button href="/" tone="dark">Back to the homepage</Button>
      </PageHero>
    </section>
  );
}
