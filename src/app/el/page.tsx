import { baseDict } from '@/content/load';
import { Home } from '@/views/Home';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('el', '/', baseDict('el').meta.home, { absolute: true });

export default function Page() {
  return <Home lang="el" />;
}
