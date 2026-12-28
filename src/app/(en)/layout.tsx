import { RootShell, rootMetadata, viewport } from '../RootShell';

export { viewport };
export const metadata = rootMetadata('en');

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
