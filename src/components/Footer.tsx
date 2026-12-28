import Link from 'next/link';
import { href, site, type Dict } from '@/content';

export function Footer({ dict }: { dict: Dict }) {
  const { lang, nav, footer } = dict;
  return (
    <footer className="footer" data-theme="night">
      <div className="wrap footer__row">
        <p>© {new Date().getFullYear()} {site.name}<br /><span className="muted">{footer.place}</span></p>
        <nav aria-label={footer.nav}>
          <ul className="footer__nav">
            <li><Link className="navlink" href={href(lang, '/work')}>{nav.work}</Link></li>
            <li><Link className="navlink" href={href(lang, '/services')}>{nav.services}</Link></li>
            <li><Link className="navlink" href={href(lang, '/studio')}>{nav.studio}</Link></li>
            <li><Link className="navlink" href={href(lang, '/contact')}>{nav.contact}</Link></li>
            <li><Link className="navlink" href={href(lang, '/legal')}>{footer.legal}</Link></li>
          </ul>
        </nav>
        <a className="link footer__mail" href={`mailto:${site.email}`}>{site.email}</a>
      </div>
      <p className="footer__word display" aria-hidden="true">Unfazed</p>
    </footer>
  );
}
