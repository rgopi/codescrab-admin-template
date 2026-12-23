import { useParams } from 'react-router-dom';
import { DocPageView } from '@/documentation/DocPageView';
import { UTILITY_DOCS } from '@/documentation/utilities';

const COLLECTION = { docs: UTILITY_DOCS, basePath: '/ui/utilities', label: 'Utilities', singular: 'utility' };

export default function UtilityDocPage() {
  const { slug = '' } = useParams();
  return <DocPageView key={slug} slug={slug} collection={COLLECTION} />;
}
