'use client';
import { useSyncExternalStore } from 'react';

const format = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' });
const listen = (change: () => void) => { const id = setInterval(change, 1000); return () => clearInterval(id); };

/** The time at the studio. The page is built ahead of time, so the time itself only shows in the browser. */
export function Clock() {
  const time = useSyncExternalStore(listen, () => format.format(), () => '--:--');
  return <time className="clock" dateTime={time === '--:--' ? undefined : time}>{time}</time>;
}
