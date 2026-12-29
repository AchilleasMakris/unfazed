import Link from 'next/link';
import { site } from '@/content/site';
import { Lanes } from '@/sections/Lanes';
import { Clock } from './Clock';
import { Name } from './Name';

const columns = [
  ['Site', [['Home', '/'], ['Work', '/work'], ['Services', '/services'], ['Studio', '/studio'], ['Contact', '/contact']]],
  ['Legal', [['Privacy policy', '/legal#privacy'], ['Terms', '/legal#terms'], ['Cookies', '/legal#cookies']]],
] as const;

export function Footer() {
  return (
    <footer className="footer">
      <Lanes cropped />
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
    </footer>
  );
}
