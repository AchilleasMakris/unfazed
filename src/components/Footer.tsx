import Link from 'next/link';
import { site } from '@/content/site';

const columns = [
  ['Index', [['Home', '/'], ['Work', '/work'], ['Services', '/services'], ['Studio', '/studio'], ['Contact', '/contact']]],
  ['Legal', [['Privacy Policy', '/legal#privacy'], ['Terms', '/legal#terms'], ['Cookies', '/legal#cookies']]],
] as const;

export function Footer() {
  return (
    <div className="footer-wrap">
      <footer className="footer on-dark c-cream">
        <div className="footer__top">
          <div className="footer__studio">
            <p className="t-h5">{site.name}</p>
            <p className="t-body c-cream-90">{site.place}</p>
            <p className="t-body"><a className="footer__link" href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
          <div className="footer__columns">
            {columns.map(([title, links]) => (
              <nav key={title} aria-label={title}>
                <p className="t-label c-cream-90">{title}</p>
                <ul className="t-body">{links.map(([name, href]) => <li key={href}><Link className="footer__link" href={href}>{name}</Link></li>)}</ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="footer__bottom">
          <p className="footer__name t-display-xl" aria-hidden="true">{site.name}</p>
          <div className="footer__bar t-label"><p>© {site.founded} {site.name}</p><p>{site.coordinates}</p></div>
        </div>
      </footer>
    </div>
  );
}
