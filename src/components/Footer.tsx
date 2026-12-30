import Link from 'next/link';
import { site } from '@/content/site';

const columns = [
  ['Site', [['Home', '/'], ['Work', '/work'], ['Services', '/services'], ['Studio', '/studio'], ['Contact', '/contact']]],
  ['Legal', [['Privacy policy', '/legal#privacy'], ['Terms', '/legal#terms'], ['Cookies', '/legal#cookies']]],
] as const;

export function Footer() {
  return (
    <footer className="footer wrap">
      <div className="footer__panel">
        <div className="footer__top">
          <div className="footer__studio">
            <p className="t-h5">Web design and development.<br /><span className="c-muted">From {site.place}.</span></p>
            <p className="t-body-l"><a className="text-link" href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
          {columns.map(([title, links]) => (
            <nav key={title} className="footer__column" aria-label={title}>
              <p className="t-label c-muted">{title}</p>
              <ul className="t-body">{links.map(([name, href]) => <li key={href}><Link className="footer__link" href={href}>{name}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <p className="footer__name" aria-hidden="true">{site.name}</p>
        <div className="footer__bar t-label c-muted"><p>© {site.founded} {site.name}</p><p>{site.coordinates}</p></div>
      </div>
    </footer>
  );
}
