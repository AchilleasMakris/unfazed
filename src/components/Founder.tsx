import Image from 'next/image';
import { href, type Dict } from '@/content';
import { TextLink } from './Button';
import { CornerFrame } from './CornerFrame';

export function Founder({ dict, link = true, heading: H = 'h2' }: { dict: Dict; link?: boolean; heading?: 'h2' | 'h3' }) {
  const { founder, lang } = dict;
  return (
    <section className="founder section" data-theme="night">
      <div className="wrap grid">
        <CornerFrame className="founder__photo">
          <Image src="/founder.jpg" alt={founder.alt} fill sizes="(max-width: 767px) 92vw, 40vw" quality={85} />
        </CornerFrame>
        <div className="founder__text">
          <div className="founder__note">
            {founder.note.map((p, i) => <p key={p} className={i === 0 ? 'display t-l' : 'lead'} data-split>{p}</p>)}
          </div>
          <div className="founder__sign" data-reveal>
            <H className="founder__name">{founder.name}</H>
            <p className="muted">{founder.role}</p>
          </div>
          <ul className="founder__facts small" data-reveal>
            <li>{founder.place}</li>
            <li>{founder.availability}</li>
          </ul>
          {link && <div data-reveal><TextLink href={href(lang, '/studio')}>{founder.link}</TextLink></div>}
        </div>
      </div>
    </section>
  );
}
