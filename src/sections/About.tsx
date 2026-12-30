import { Title } from '@/components/Title';
import { getSettings } from '@/content/load';
import { site } from '@/content/site';
import { Polaroid } from './Polaroid';

/** The panel about the studio: a number, the founder and the facts. The studio page shows it without the number. */
export async function About({ number = true }: { number?: boolean }) {
  const { availability, launched } = await getSettings();
  return (
    <section className="wrap" aria-labelledby="about-title">
      <div className={`about panel${number ? '' : ' about--two'}`}>
        <div className="about__head">
          <div className="stack"><p className="t-label c-blue">[ Inside Unfazed ]</p><Title id="about-title" className="t-h3">{'Small\u00a0team. Big\u00a0footprint'}</Title></div>
          <p className="t-label c-muted">Since {site.founded}, in Larissa</p>
        </div>
        <div className="about__cards">
          {number && <div className="about__card about__number" data-rise=""><p className="t-label c-muted">Brands launched</p><p className="about__big">{launched}</p></div>}
          <div className="about__card about__photo" data-rise=""><Polaroid /><p className="t-label c-muted" aria-hidden="true">[ Turn it over ]</p></div>
          <div className="about__card about__info" data-rise="">
            <div className="about__facts">
              <h3 className="t-h5">Based in {site.place}</h3>
              <p className="about__chip t-label"><span className="dot" />Next free slot: {availability}</p>
              <p className="t-body c-muted">We’re a small team of designers and developers in Larissa. No handoffs: the people you meet are the people who do the work.</p>
            </div>
            <div className="about__sign"><p className="t-body">{site.founder}</p><p className="t-label c-muted">{site.role}</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
