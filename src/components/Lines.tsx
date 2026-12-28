import type { CSSProperties } from 'react';

/** A headline broken by hand. `intro` is for the first screen: it rises with CSS alone. */
export function Lines({ lines, intro = false }: { lines: readonly string[]; intro?: boolean }) {
  return (
    <span className={intro ? 'lines lines--intro' : 'lines'}>
      {lines.map((line, i) => (
        <span key={line}>
          {intro ? <span style={{ '--i': i } as CSSProperties}>{line}</span> : line}
          {i < lines.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}
