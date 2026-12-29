import { RootShell, rootMetadata, viewport } from '../RootShell';

export { viewport };
export const metadata = rootMetadata;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell>{children}</RootShell>;
}
