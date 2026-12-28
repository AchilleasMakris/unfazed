import { baseDict } from '@/content/load';
import { Home } from '@/views/Home';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('en', '/', baseDict('en').meta.home, { absolute: true });

export default function Page() {
  return <Home lang="en" />;
}
