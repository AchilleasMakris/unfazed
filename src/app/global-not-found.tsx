import { NotFound } from '@/components/NotFound';
import { RootShell, rootMetadata, viewport } from './RootShell';

export { viewport };
export const metadata = { ...rootMetadata, title: 'Page not found', description: 'This page does not exist.' };

/** Any unknown address. */
export default function Page() {
  return <RootShell alone><NotFound /></RootShell>;
}
