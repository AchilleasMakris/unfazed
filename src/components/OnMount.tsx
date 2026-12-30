import { hang } from './hang';
import type { CSSProperties } from 'react';
import { Gate } from '@/engine/next';

/**
 * The title of a page. On the first page of a visit its words rise, once. They are in the HTML and move
 * with CSS, so the largest text on the screen never waits for a script.
 * Every page has one, and the gate in it holds the page change until the page itself has arrived.
 */
export function OnMount({ text, dot = false, className, lang }: { text: string; dot?: boolean; className: string; lang?: string }) {
  const words = text.split(' ');
  return (
    <h1 className={className} lang={lang} style={hang(text)}>
      <Gate />
      {words.map((word, i) => (
        <span key={i}>
          {i > 0 && ' '}
          <span className="mount__word"><span style={{ '--i': i } as CSSProperties}>{word}{dot && i === words.length - 1 && <span className="c-blue">.</span>}</span></span>
        </span>
      ))}
    </h1>
  );
}
