import Link from 'next/link';

/** The arrow takes the bend: in from the left, out of the top. */
export function BendArrow({ className = '' }: { className?: string }) {
  return (
    <svg className={`arrow ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path className="arrow__path" pathLength={1} d="M2 18H9.5A7.5 7.5 0 0 0 17 10.5V3.5" />
      <path className="arrow__head" d="M11.6 8.4 17 3l5.4 5.4" />
    </svg>
  );
}

type Props = { href: string; children: React.ReactNode; tone?: 'corner' | 'solid' | 'line'; className?: string };

export function ButtonLink({ href, children, tone = 'corner', className = '' }: Props) {
  return (
    <Link href={href} className={`btn btn--${tone} ${className}`}>
      <span>{children}</span>
      <BendArrow />
    </Link>
  );
}

export function TextLink({ href, children, className = '' }: Omit<Props, 'tone'>) {
  return (
    <Link href={href} className={`textlink ${className}`}>
      <span>{children}</span>
      <BendArrow />
    </Link>
  );
}
