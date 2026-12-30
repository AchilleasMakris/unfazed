import asleep from '@/drawings/horse-asleep.svg';
import { Button } from './Button';
import { PageHero } from './PageHero';

export function NotFound() {
  return (
    <PageHero title="404" drawing={{ src: asleep, alt: 'A horse, asleep', name: 'asleep' }}>
      <p>This page does not exist or has moved.</p>
      <Button href="/">Back to the homepage</Button>
    </PageHero>
  );
}
