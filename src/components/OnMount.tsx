import type { CSSProperties, ElementType } from 'react';

/**
 * A headline whose words or letters rise when the page opens. The parts are in the HTML and move with
 * CSS, so the largest text on the screen never waits for a script.
 */
export function OnMount({ as: Tag = 'h1', text, by = 'word', dot, className = '', lang, y, each, duration, delay = 0 }: {
  as?: ElementType;
  text: string;
  by?: 'word' | 'char';
  /** A blue full stop: part of the last word, or popping in by itself. */
  dot?: 'word' | 'pop';
  className?: string;
  lang?: string;
  /** How far it rises in pixels, seconds between parts, seconds for each part, seconds before the first. */
  y: number; each: number; duration: number; delay?: number;
}) {
  const words = text.split(' ');
  const parts = by === 'char' ? words.map((w) => [...w]) : words.map((w) => [w]);
  const before = parts.map((_, w) => parts.slice(0, w).reduce((n, p) => n + p.length, 0));
  const style = { '--from': `${y}px`, '--each': `${each}s`, '--for': `${duration}s`, '--wait': `${delay}s` } as CSSProperties;
  return (
    <Tag className={`mount ${className}`} lang={lang} style={style} aria-label={by === 'char' ? `${text}${dot ? '.' : ''}` : undefined}>
      {parts.map((word, w) => (
        <span key={w} aria-hidden={by === 'char' || undefined}>
          {w > 0 && ' '}
          <span className="mount__word">
            {word.map((part, i) => (
              <span key={i} className="mount__part" style={{ '--i': before[w] + i } as CSSProperties}>
                {part}
                {dot === 'word' && w === words.length - 1 && i === word.length - 1 && <span className="c-accent">.</span>}
              </span>
            ))}
          </span>
        </span>
      ))}
      {dot === 'pop' && <span className="mount__dot c-accent" aria-hidden={by === 'char' || undefined}>.</span>}
    </Tag>
  );
}
