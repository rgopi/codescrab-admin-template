import { COMPONENT_CATEGORIES, COMPONENT_DOCS } from '@/documentation/components';
import { DocsIndexView } from '@/documentation/DocsIndexView';

export default function ComponentsIndexPage() {
  return (
    <DocsIndexView
      docs={COMPONENT_DOCS}
      categories={[...COMPONENT_CATEGORIES]}
      basePath="/ui/components"
      title="Components"
      description={`${COMPONENT_DOCS.length} documented components. Each page has live examples, a playground, copyable TSX and HTML, props and accessibility notes.`}
      noun="components"
    />
  );
}
