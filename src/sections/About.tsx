import { Title } from '@/components/Title';
import { getSettings } from '@/content/load';
import { site } from '@/content/site';
import { Polaroid } from './Polaroid';

/** The panel about the studio: a number, the founder and the facts. The studio page has said the facts already: there the note from the back of the photo stands open. */
export async function About({ founder = false }: { founder?: boolean }) {
  const { availability, launched } = await getSettings();
  return (
    <section className={`g about${founder ? ' about--two' : ''}`} aria-labelledby="about-title">
        <div className="about__head"><div className="tile tile--fit"><Title id="about-title" className="x-l">{founder ? 'Who you’ll\u00a0meet' : 'Small\u00a0team. Nobody to hide\u00a0behind'}</Title></div></div>
        <div className="about__cards">
          {!founder && <div className="about__card about__number" data-rise=""><p className="t-label c-muted">Websites launched</p><p className="about__big">{launched}</p></div>}
          <div className="about__card about__photo" data-rise=""><Polaroid turns={!founder} /></div>
          <div className="about__card about__info" data-rise="">
            {founder ? <div className="about__note">{site.note.map((line, i) => <p key={line} className={i ? 'x-s' : 'x-m c-blue'}>{line}</p>)}</div> : <div className="about__facts">
              <h3 className="x-m">Based in {site.place}</h3>
              <p className="about__chip t-label"><span className="dot" />Next free slot: {availability}</p>
              <p className="x-xs c-muted">We’re small on purpose. The people you meet are the people who design your site, build it and answer when you write.</p>
            </div>}
            <div className="about__sign"><p className="x-xs">{site.founder}</p><p className="t-label c-muted">{site.role}</p></div>
          </div>
        </div>
    </section>
  );
}
