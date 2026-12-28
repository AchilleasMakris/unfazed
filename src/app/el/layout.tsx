import { RootShell, rootMetadata, viewport } from '../RootShell';

export { viewport };
export const metadata = rootMetadata('el');

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="el">{children}</RootShell>;
}
