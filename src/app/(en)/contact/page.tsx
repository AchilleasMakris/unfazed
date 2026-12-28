import { baseDict } from '@/content/load';
import { Contact } from '@/views/Contact';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('en', '/contact', baseDict('en').meta.contact);

export default function Page() {
  return <Contact lang="en" />;
}
