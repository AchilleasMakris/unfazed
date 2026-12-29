import { Button } from '@/components/Button';
import { OnMount } from '@/components/OnMount';
import { site } from '@/content/site';
import { Lanes } from './Lanes';

/** The homepage opens with the headline and the large symbol, which draws itself once. */
export function Hero() {
  return (
    <section className="hero">
      <Lanes />
      <div className="hero__title">
        <p className="t-body-l c-accent">Web design &amp; development</p>
        <OnMount className="t-hero" text="Κάθε brand θέλει το δικό του site" lang="el" dot />
      </div>
      <div className="hero__sign">
        <p className="t-body-l" lang="el">Είμαστε μικρό στούντιο. Σχεδιάζουμε και χτίζουμε κάθε site από την αρχή.</p>
        <Button href="/work">Explore work</Button>
        <p className="hero__place t-label c-muted">{site.place}</p>
      </div>
    </section>
  );
}
