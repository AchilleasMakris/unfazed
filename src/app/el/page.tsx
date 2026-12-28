import { getDict } from '@/content';
import { Home } from '@/views/Home';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('el', '/', getDict('el').meta.home, true);

export default function Page() {
  return <Home lang="el" />;
}
