import { More } from './Button';
import { PageHero } from './PageHero';

export function NotFound() {
  return (
    <section className="lost">
      <PageHero title="404">
        <p className="t-body-l">This page does not exist or has moved.</p>
        <More href="/">Back to the homepage</More>
      </PageHero>
    </section>
  );
}
