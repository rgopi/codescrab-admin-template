import { DocsIndexView } from '@/documentation/DocsIndexView';
import { UTILITY_DOCS } from '@/documentation/utilities';

export default function UtilitiesPage() {
  return <DocsIndexView docs={UTILITY_DOCS} categories={['Utilities']} basePath="/ui/utilities" title="Utilities" description="Tailwind classes and theme tokens for layout, colour and spacing, with live examples." noun="utilities" />;
}
