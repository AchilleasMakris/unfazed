import { lostRoad } from '@/content/roads';
import { Button } from './Button';
import { PageHero } from './PageHero';

export function NotFound() {
  return (
    <PageHero title="404" road={lostRoad} tall>
      <p>This page does not exist or has moved.</p>
      <Button href="/">Back to the homepage</Button>
    </PageHero>
  );
}
