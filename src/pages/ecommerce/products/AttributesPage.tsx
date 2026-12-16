import { Badge } from '@/components/feedback/Feedback';
import { num } from '../../dashboards/kit';
import { EntityManager } from '../shared';

type Row = { id: string; name: string; type: string; values: string; categories: string; filterable: boolean; required: boolean };

const INITIAL: Row[] = [
  { id: 'a1', name: 'Size', type: 'Buttons', values: 'XS, S, M, L, XL, XXL', categories: 'Fashion', filterable: true, required: true },
  { id: 'a2', name: 'Shoe size (UK)', type: 'Buttons', values: '5, 6, 7, 8, 9, 10, 11', categories: 'Footwear', filterable: true, required: true },
  { id: 'a3', name: 'Colour', type: 'Colour swatch', values: 'Black, White, Indigo, Maroon, Green, Beige', categories: 'Fashion, Footwear, Electronics', filterable: true, required: false },
  { id: 'a4', name: 'Fabric', type: 'Dropdown', values: 'Cotton, Linen, Silk blend, Rayon, Polyester', categories: 'Fashion', filterable: true, required: false },
  { id: 'a5', name: 'Capacity', type: 'Dropdown', values: '1 L, 3 L, 5 L, 7 L', categories: 'Home and kitchen', filterable: true, required: false },
  { id: 'a6', name: 'Battery life', type: 'Number', values: 'Hours', categories: 'Electronics', filterable: false, required: false },
  { id: 'a7', name: 'Weight', type: 'Number', values: 'Grams', categories: 'Grocery, Beauty', filterable: false, required: true },
  { id: 'a8', name: 'Skin type', type: 'Checkboxes', values: 'Oily, Dry, Combination, Sensitive', categories: 'Beauty', filterable: true, required: false },
  { id: 'a9', name: 'Language', type: 'Dropdown', values: 'English, Hindi, Tamil, Bengali, Marathi', categories: 'Books', filterable: true, required: false },
  { id: 'a10', name: 'Age group', type: 'Dropdown', values: '0-2 years, 3-5 years, 6-8 years, 9+ years', categories: 'Toys and baby', filterable: true, required: false },
];

export default function AttributesPage() {
  return (
    <EntityManager<Row>
      title="Attributes"
      description="Options such as size and colour that create variants and power store filters."
      noun="attribute"
      icon="sliders"
      initial={INITIAL}
      blank={{ name: '', type: 'Dropdown', values: '', categories: '', filterable: true, required: false }}
      stats={(rows) => [
        { label: 'Attributes', value: num(rows.length), icon: 'sliders' },
        { label: 'Used as filters', value: num(rows.filter((r) => r.filterable).length), icon: 'filter', tone: 'info' },
        { label: 'Required', value: num(rows.filter((r) => r.required).length), icon: 'shield-check', tone: 'warning' },
        { label: 'Total values', value: num(rows.reduce((a, r) => a + r.values.split(',').filter(Boolean).length, 0)), icon: 'list', tone: 'success' },
      ]}
      columns={[
        { key: 'name', header: 'Attribute', sortable: true, cell: (r) => <span className="font-medium text-fg">{r.name}</span> },
        { key: 'type', header: 'Input type', sortable: true, filter: 'select' },
        {
          key: 'values',
          header: 'Values',
          width: '20rem',
          cell: (r) => (
            <span className="flex flex-wrap gap-1">
              {r.values.split(',').map((v) => v.trim()).filter(Boolean).slice(0, 5).map((v) => (
                <Badge key={v} tone="secondary" variant="outline" size="sm">{v}</Badge>
              ))}
              {r.values.split(',').length > 5 && <span className="text-xs text-fg-muted">+{r.values.split(',').length - 5}</span>}
            </span>
          ),
        },
        { key: 'categories', header: 'Categories', width: '14rem' },
        { key: 'filterable', header: 'Filter', accessor: (r) => (r.filterable ? 'Yes' : 'No'), filter: 'select', align: 'center' },
        { key: 'required', header: 'Required', accessor: (r) => (r.required ? 'Yes' : 'No'), filter: 'select', align: 'center', defaultHidden: true },
      ]}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'type', label: 'Input type', type: 'select', options: ['Dropdown', 'Buttons', 'Colour swatch', 'Checkboxes', 'Number', 'Text'] },
        { key: 'values', label: 'Values', type: 'textarea', wide: true, required: true, hint: 'Separate values with commas. For numbers, enter the unit.' },
        { key: 'categories', label: 'Categories', wide: true, placeholder: 'Fashion, Footwear' },
        { key: 'filterable', label: 'Show as a store filter', type: 'switch' },
        { key: 'required', label: 'Required on products', type: 'switch' },
      ]}
    />
  );
}
