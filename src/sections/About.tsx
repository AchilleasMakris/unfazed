import { getSettings } from '@/content/load';
import { site } from '@/content/site';
import { Polaroid } from './Polaroid';

/** The dark panel about the studio. The studio page shows it without the number card. */
export async function About({ label = '[ Inside Unfazed ]', stat = true }: { label?: string; stat?: boolean }) {
  const { availability, launched } = await getSettings();
  return (
    <section className={`about on-dark${stat ? '' : ' about--short'}`}>
      <div className="about__panel">
        <div className="about__head">
          <div className="about__title">
            <p className="t-label c-cream">{label}</p>
            <h2 className="t-h3 c-cream" data-text="rise" data-y="48" data-each="0.06">Small <span>team.</span> <span>Big</span> footprint<span className="c-blue">.</span></h2>
          </div>
          <p className="t-label c-cream">Est. {site.founded} — Larissa / Remote</p>
        </div>
        <div className="about__cards">
          {stat && (
            <div className="about__card about__stat">
              <div data-appear data-y="24" data-for="0.9" data-delay="0.12" data-at="0.4" data-replay><p className="t-h3 c-cream">{launched}</p><p className="t-label c-subtle">Brands launched</p></div>
            </div>
          )}
          <div className="about__card about__photo"><Polaroid /><p className="t-label c-subtle" aria-hidden="true">[ Flip the photo ]</p></div>
          <div className="about__card about__info">
            <div className="about__facts">
              <h3 className="t-h5 c-cream">Based in {site.place}</h3>
              <p className="about__chip t-label c-cream"><span className="about__dot" />{availability}</p>
              <p className="t-body c-cream-72">We’re a small team of designers and developers in Larissa. No handoffs — the people you meet are the people who do the work.</p>
            </div>
            <div className="about__sign"><p className="t-body c-cream">{site.founder}</p><p className="t-label c-cream">{site.role}</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
