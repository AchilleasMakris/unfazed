import { caseMetadata, caseParams } from '../../../case';
import { Case } from '@/views/Case';

export const generateStaticParams = caseParams;
export const generateMetadata = ({ params }: PageProps<'/el/work/[slug]'>) => caseMetadata('el', params);

export default async function Page({ params }: PageProps<'/el/work/[slug]'>) {
  return <Case lang="el" slug={(await params).slug} />;
}
