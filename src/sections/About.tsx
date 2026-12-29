import Image from 'next/image';
import { Button } from '@/components/Button';
import { Clock } from '@/components/Clock';
import { getProjects, getSettings } from '@/content/load';
import { site } from '@/content/site';
import { Lanes } from './Lanes';
import { Polaroid } from './Polaroid';

/** Who is behind the studio: the promise, the founder, the work so far, the place and the free slots. */
export async function About() {
  const [{ availability, launched }, projects] = await Promise.all([getSettings(), getProjects()]);
  return (
    <section className="about" aria-labelledby="about-title">
      <div className="about__promise on-blue" data-appear data-y="60">
        <Lanes cropped />
        <h2 id="about-title" className="t-h1">Small team. Big&nbsp;footprint.</h2>
        <p className="t-body-l">We’re a small team of designers and developers in Larissa. No handoffs: the people you meet are the people who do the work.</p>
      </div>
      <div className="about__founder" data-appear data-y="60" data-delay="0.1">
        <Polaroid />
        <p className="t-body-l c-muted">{site.role}</p>
      </div>
      <div className="about__work" data-appear data-y="60">
        <div className="about__covers" aria-hidden="true">
          {projects.slice(0, 5).map(({ slug, cover }) => <span key={slug}><Image src={cover.src} alt="" fill sizes="220px" quality={85} /></span>)}
        </div>
        <p className="about__fact t-body-l c-muted"><span className="t-h1">{launched}</span> brands launched</p>
      </div>
      <div className="about__place" data-appear data-y="60" data-delay="0.1">
        <p className="t-body-l c-muted">{site.place}, since {site.founded}</p>
        <p className="about__fact t-body-l c-muted"><Clock className="t-h1" /> at the studio right now</p>
      </div>
      <div className="about__slots on-light" data-appear data-y="60" data-delay="0.2">
        <p className="t-h4"><span className="about__dot" aria-hidden="true" />{availability}</p>
        <Button href="/contact" tone="dark">Start a project</Button>
      </div>
    </section>
  );
}
