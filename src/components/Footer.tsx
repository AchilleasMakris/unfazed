import Link from 'next/link';
import { site } from '@/content/site';

const columns = [
  ['Site', [['Home', '/'], ['Work', '/work'], ['Services', '/services'], ['Studio', '/studio'], ['Contact', '/contact']]],
  ['Legal', [['Privacy policy', '/legal#privacy'], ['Terms', '/legal#terms'], ['Cookies', '/legal#cookies']]],
] as const;

export function Footer() {
  return (
    <footer className="g footer">
      <div className="footer__base"><a className="text-link" href={`mailto:${site.email}`}>{site.email}</a><span>{site.coordinates}</span></div>
      <div className="footer__top" data-cells="">
        <div className="tile footer__studio">
          <p className="x-m">Web design and development.<br /><span className="c-muted">From {site.place}.</span></p>
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} className="tile footer__column x-xs" aria-label={title}>
            <p className="c-muted">{title}</p>
            <ul>{links.map(([name, href]) => <li key={href}><Link className="footer__link" href={href}>{name}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className="tile footer__sign" aria-hidden="true"><p className="footer__name">{site.name}</p></div>
      <div className="tile footer__bar"><p className="t-label c-muted">© {site.founded} {site.name}</p></div>
    </footer>
  );
}
