'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CORNER, INNER, OUTER } from './symbol';

/** The symbol in the corner of the footer. After a project the blue part carries an invitation. */
export function Mark() {
  const invites = usePathname().startsWith('/work/');
  return (
    <>
      {invites && <Link className="footer__invite" href="/contact" aria-label="Your brand is next. Start a project" />}
      <svg className="footer__mark" viewBox="-96 -83.4 117 83.4" preserveAspectRatio="xMaxYMin meet" aria-hidden="true" focusable="false">
        <path d={INNER} /><path d={OUTER} /><path d={`${CORNER}M15-6H21V0H15Z`} />
        {invites && <>
          <text x="-91.5" y="-7.2">Your brand is next<tspan>.</tspan></text>
          <g className="footer__arrow"><rect x="4" y="-14.5" width="10" height="10" rx="2.5" /><path d="M7-11.5l4 4M11.2-10.8v3.5H7.7" /></g>
        </>}
      </svg>
    </>
  );
}
