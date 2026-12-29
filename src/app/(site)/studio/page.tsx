import { Finale } from '@/sections/Finale';
import { PageHero } from '@/components/PageHero';
import { getSettings } from '@/content/load';
import { Portrait } from '@/sections/Portrait';
import { Rules } from '@/sections/Rules';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/studio', { title: 'The studio in Larissa, Greece', description: 'Unfazed is a small team of designers and developers in Larissa, Greece. The people you meet are the people who do the work.' });

export default async function Studio() {
  const { launched, availability } = await getSettings();
  return (
    <>
      <div className="belief">
        <PageHero title="Studio" meta={['Brand', 'Web', 'Motion']}><p className="t-body-l">Unfazed is a small team of designers and developers in Larissa, working with brands everywhere.</p></PageHero>
        <section className="manifesto">
          <p className="t-lead" data-text="fade">We believe the best brands are <strong>built to move.</strong> Strategy you can say in one breath, identities you can spot from across the street, and motion that makes every screen feel <strong>alive.</strong></p>
        </section>
      </div>
      <Portrait launched={launched} availability={availability} />
      <Rules />
      <Finale />
    </>
  );
}
