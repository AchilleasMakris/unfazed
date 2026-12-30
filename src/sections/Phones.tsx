import Image from 'next/image';
import type { Project } from '@/content/types';

/** Two or three screens of the website on a phone, side by side. A phone shows them in the parts already. */
export function Phones({ parts, phone }: Pick<Project, 'parts' | 'phone'>) {
  const all = parts.flatMap((part) => part.phone ?? []);
  const shown = all.length > 2 ? all.slice(-3) : [...(phone ? [phone] : []), ...all];
  if (shown.length < 2) return null;
  return (
    <div className="wrap phones"><ul className="phones__panel panel" data-rise="">{shown.map((p) => <li key={p.src}><Image src={p.src} alt={p.alt} width={p.width} height={p.height} quality={85} sizes="20vw" /></li>)}</ul></div>
  );
}
