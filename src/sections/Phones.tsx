import Image from 'next/image';
import type { Project } from '@/content/types';

/** Two or three screens of the website on a phone, side by side. Not on a phone: they would be too small there, and its film shows the same. */
export function Phones({ parts, phone }: Pick<Project, 'parts' | 'phone'>) {
  const all = parts.flatMap((part) => part.phone ?? []);
  const shown = all.length > 2 ? all.slice(-3) : [...(phone ? [phone] : []), ...all];
  if (shown.length < 2) return null;
  return (
    <div className="g phones"><ul className="phones__panel" data-rise="">{shown.map((p) => <li key={p.src}><Image src={p.src} alt={p.alt} width={p.width} height={p.height} quality={85} loading="eager" fetchPriority="low" sizes="20vw" /></li>)}</ul></div>
  );
}
