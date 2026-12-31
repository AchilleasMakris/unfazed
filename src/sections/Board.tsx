import type { Brand, Picture } from '@/content/types';
import { Title } from '@/components/Title';

/** Dark or light words, whichever can be read on a colour (WCAG). */
function wordsOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#0b0c0f' : '#ffffff';
}
const on = (hex: string) => ({ background: hex, color: wordsOn(hex) });

// Next has nothing to make smaller here: the files are drawings, or made for this size.
// eslint-disable-next-line @next/next/no-img-element
const Show = ({ picture: { src, alt, width, height }, most }: { picture: Picture; most?: number }) => <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" style={most ? { maxWidth: most } : undefined} />;

/** What a brand is made of: its logo, its colours, its letters, its drawings. One board of whole cells, and the only place where the colours are the client's. */
export function Board({ brand: { ground, logo, mark, colours, type, details, full }, client }: { brand: Brand; client: string }) {
  return (
    <section className="g board" aria-labelledby="board-title">
      <div className="tile tile--fit board__head"><Title id="board-title" className="x-l">The brand</Title></div>
      <div className="board__sheet">
        <div className={`board__row board__row--logo${mark ? '' : ' is-one'}`} data-settle="">
          <div className="board__logo" style={on(ground)}><Show picture={logo} most={/\.svg($|\?)/.test(logo.src) ? undefined : Math.round(logo.width * 0.8)} />{/* pixels are never made larger */}</div>
          {mark && <div className="board__mark" style={on(mark.ground)}><Show picture={mark.picture} /></div>}
        </div>
        {colours.length > 0 && (
          <ul className="board__row board__colours" data-settle="" aria-label={`The colours of ${client}`}>
            {colours.map(({ name, hex }) => <li key={name + hex} style={on(hex)}><span>{name}</span><span className="board__hex">{hex.toUpperCase()}</span></li>)}
          </ul>
        )}
        {type.length > 0 && (
          <div className={`board__row board__type${type.length === 1 ? ' is-one' : ''}`} data-settle="">
            {type.map(({ family, note, ground: under, picture }) => (
              <figure key={family + note} style={on(under)}>
                <Show picture={picture} />
                <figcaption><span>{family}</span><span>{note}</span></figcaption>
              </figure>
            ))}
          </div>
        )}
        {details.length > 0 && (
          <ul className={`board__row board__details${full ? ' is-full' : ''}${details.length === 3 ? ' is-three' : ''}`} data-settle="">
            {details.map(({ picture, ground: under }) => <li key={picture.src} style={on(under)}><Show picture={picture} /></li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
