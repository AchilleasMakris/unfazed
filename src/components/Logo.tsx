import { CORNER, INNER, OUTER } from './symbol';

export function Logo() {
  return (
    <svg viewBox="-96 -100 117 100" width="28.08" height="24" aria-hidden="true">
      <path fill="var(--cream)" d={INNER} />
      <path fill="var(--cream)" d={OUTER} />
      <path fill="var(--blue)" d={CORNER} />
    </svg>
  );
}
