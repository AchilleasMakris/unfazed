import Link from 'next/link';
import { Bend } from '@/bend/Bend';
import { href, site, type Dict } from '@/content';
import { BendArrow } from './Button';
import { Lines } from './Lines';

/** The last corner before the footer. It is empty, so it is offered to the visitor. */
export function Closing({ dict }: { dict: Dict }) {
  const { lang, cta } = dict;
  return (
    <section className="closing" data-theme="night">
      <Bend />
      <div className="closing__inner wrap">
        <h2 className="display t-xl" data-split><Lines lines={cta.title} /></h2>
        <p className="closing__mail"><span className="muted">{cta.email}</span><br /><a className="link" href={`mailto:${site.email}`}>{site.email}</a></p>
      </div>
      <Link href={href(lang, '/contact')} className="closing__corner wrap">
        <span className="display t-l">{cta.button}</span>
        <span className="closing__slots">{cta.availability}</span>
        <BendArrow />
      </Link>
    </section>
  );
}
