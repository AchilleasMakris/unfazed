const OUTER = 'M-150.81 -40.72H-121.35C-98.28 -40.72 -79.59 -59.42 -79.59 -82.48V-106.14C-79.59 -107.22 -78.81 -108 -77.73 -108H-62.88C-61.81 -108 -61.03 -107.22 -61.03 -106.14V-82.48C-61.03 -49.17 -88.03 -22.16 -121.35 -22.16H-150.81C-151.89 -22.16 -152.67 -22.94 -152.67 -24.02V-38.86C-152.67 -39.94 -151.89 -40.72 -150.81 -40.72Z';
const INNER = 'M-150.81 -67.4H-121.35C-113.02 -67.4 -106.27 -74.15 -106.27 -82.48V-106.14C-106.27 -107.22 -105.49 -108 -104.41 -108H-89.56C-88.49 -108 -87.71 -107.22 -87.71 -106.14V-82.48C-87.71 -63.9 -102.77 -48.84 -121.35 -48.84H-150.81C-151.89 -48.84 -152.67 -49.62 -152.67 -50.7V-65.54C-152.67 -66.62 -151.89 -67.4 -150.81 -67.4Z';
const CORNER = 'M-161.48 -14.04H-121.35C-83.55 -14.04 -52.91 -44.68 -52.91 -82.48V-105.22C-52.91 -106.83 -51.74 -108 -50.12 -108H-31.33C-29.71 -108 -28.55 -106.83 -28.55 -105.22V5.22C-28.55 6.83 -29.71 8 -31.33 8H-161.48C-163.1 8 -164.27 6.83 -164.27 5.22V-11.26C-164.27 -12.87 -163.1 -14.04 -161.48 -14.04Z';

export function Symbol({ className = '' }: { className?: string }) {
  return (
    <svg className={`symbol ${className}`} viewBox="-164.27 -108 135.72 116" aria-hidden="true" focusable="false">
      <path className="symbol__lane symbol__lane--inner" d={INNER} />
      <path className="symbol__lane symbol__lane--outer" d={OUTER} />
      <path className="symbol__corner" d={CORNER} />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo" aria-hidden="true">
      <Symbol />
      <span className="logo__word">Unfazed</span>
    </span>
  );
}
