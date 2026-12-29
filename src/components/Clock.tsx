'use client';
import { useSyncExternalStore } from 'react';

const format = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' });
const listen = (change: () => void) => { const id = setInterval(change, 1000); return () => clearInterval(id); };

/** The time at the studio. The page is built ahead of time, so the time itself only shows in the browser. */
export function Clock({ className }: { className?: string }) {
  const time = useSyncExternalStore(listen, () => format.format(), () => '--:--');
  const [hours, minutes] = time.split(':');
  return <time className={`clock ${className ?? ''}`} dateTime={hours === '--' ? undefined : time}>{hours}<span className="clock__colon">:</span>{minutes}</time>;
}
