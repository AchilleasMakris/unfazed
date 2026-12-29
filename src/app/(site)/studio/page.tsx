import { Finale } from '@/sections/Finale';
import { PageHero } from '@/components/PageHero';
import { About } from '@/sections/About';
import { Rules } from '@/sections/Rules';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/studio', { title: 'Studio', description: 'Unfazed is a small team of designers and developers in Larissa, Greece. The people you meet are the people who do the work.' });

export default function Studio() {
  return (
    <>
      <PageHero title="Studio" lanes="left" meta={['Brand', 'Web', 'Motion']}><p className="t-body-l">Unfazed is a small team of designers and developers in Larissa, working with brands everywhere.</p></PageHero>
      <section className="manifesto">
        <p className="t-lead" data-text="fade">We believe the best brands are <strong>built to move.</strong> Strategy you can say in one breath, identities you can spot from across the street, and motion that makes every screen feel <strong>alive.</strong></p>
      </section>
      <About />
      <Rules />
      <Finale />
    </>
  );
}
