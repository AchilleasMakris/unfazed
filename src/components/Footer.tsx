import Link from 'next/link';
import { site } from '@/content/site';
import { Clock } from './Clock';
import { Name } from './Name';
import { CORNER, INNER, OUTER } from './symbol';
import { Under } from './Under';

const columns = [
  ['Site', [['Home', '/'], ['Work', '/work'], ['Services', '/services'], ['Studio', '/studio'], ['Contact', '/contact']]],
  ['Legal', [['Privacy policy', '/legal#privacy'], ['Terms', '/legal#terms'], ['Cookies', '/legal#cookies']]],
] as const;

export function Footer() {
  return (
    <Under>
      <svg className="footer__mark" viewBox="-96 -83.4 117 83.4" preserveAspectRatio="xMaxYMin meet" aria-hidden="true" focusable="false"><path d={INNER} /><path d={OUTER} /><path d={`${CORNER}M15-6H21V0H15Z`} /></svg>
      <div className="footer__top">
        <div className="footer__studio">
          <p className="t-body-l c-muted">Web design and development.<br />From {site.place}, for brands everywhere.</p>
          <p className="t-h3"><a className="footer__mail" href={`mailto:${site.email}`}>{site.email}</a></p>
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} className="footer__column" aria-label={title}>
            <p className="t-label c-muted">{title}</p>
            <ul className="t-body-l">{links.map(([name, href]) => <li key={href}><Link className="footer__link" href={href}>{name}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <Name text={site.name} />
      <div className="footer__bar t-label c-muted">
        <p>© {site.founded} {site.name}</p>
        <p><Clock /> in Larissa</p>
        <p>{site.coordinates}</p>
      </div>
    </Under>
  );
}
