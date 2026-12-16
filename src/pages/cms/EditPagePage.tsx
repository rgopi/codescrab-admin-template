import { useSearchParams } from 'react-router-dom';
import { useCmsPages } from './data';
import { PageForm } from './PageForm';

/** Edit a page: /cms/pages/edit?id=pg2. */
export default function EditPagePage() {
  const [params] = useSearchParams();
  const pages = useCmsPages();
  const page = pages.find((p) => p.id === params.get('id')) ?? pages[1] ?? pages[0]!;
  return <PageForm key={page.id} page={page} />;
}
