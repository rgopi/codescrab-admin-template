import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, InputGroup, Select, Textarea } from '@/components/forms/Input';
import { FileInput } from '@/components/forms/Upload';
import { rules, useForm } from '@/components/forms/validation';
import { PageHeader } from '@/components/navigation/PageHeader';
import { TagInput } from '@/plugins/inputs/Combobox';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { inr } from '../../dashboards/kit';
import { BRANDS, CATEGORIES, shop, useProducts, type Product, type ProductStatus } from '../data';
import { ProductImage } from '../shared';

type Values = {
  name: string;
  sku: string;
  category: string;
  brand: string;
  description: string;
  price: string;
  mrp: string;
  cost: string;
  gst: string;
  hsn: string;
  stock: string;
  reorder: string;
  warehouse: string;
  status: ProductStatus;
};

const toValues = (p?: Product): Values => ({
  name: p?.name ?? '',
  sku: p?.sku ?? '',
  category: p?.category ?? 'electronics',
  brand: p?.brand ?? BRANDS[0]!.id,
  description: p?.description ?? '',
  price: p ? String(p.price) : '',
  mrp: p ? String(p.mrp) : '',
  cost: p ? String(p.cost) : '',
  gst: String(p?.gst ?? 18),
  hsn: p?.hsn ?? '',
  stock: p ? String(p.stock) : '0',
  reorder: String(p?.reorder ?? 20),
  warehouse: p?.warehouse ?? 'Bhiwandi',
  status: p?.status ?? 'Draft',
});

const money = (label: string) =>
  rules.custom<string>((v) => v === '' || (Number(v) >= 0 && !Number.isNaN(Number(v))), `Enter the ${label} as a number of rupees.`);

/** Shared by Add product and Edit product. */
export function ProductForm({ product }: { product?: Product }) {
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const products = useProducts();
  const [variants, setVariants] = useState<string[]>(product?.variants ?? []);
  const [tags, setTags] = useState<string[]>(product?.tags ?? []);
  const [images, setImages] = useState<string[]>([]);
  const [trackStock, setTrackStock] = useState(true);
  const [featured, setFeatured] = useState(false);

  const form = useForm<Values>(toValues(product), {
    name: [rules.required('Enter the product name.'), rules.maxLength(120)],
    sku: [
      rules.required('Enter a SKU.'),
      rules.pattern(/^[A-Z0-9-]+$/, 'Use capital letters, numbers and hyphens only.'),
      rules.custom<string>((v) => !products.some((p) => p.sku === v && p.id !== product?.id), 'Another product already uses this SKU.'),
    ],
    price: [rules.required('Enter the selling price.'), money('price')],
    mrp: [money('MRP'), rules.custom<string>((v, all) => v === '' || Number(v) >= Number(all.price), 'MRP cannot be lower than the selling price.')],
    cost: [money('cost')],
    hsn: [rules.pattern(/^(\d{4}|\d{6}|\d{8})?$/, 'HSN codes have 4, 6 or 8 digits.')],
    stock: [rules.custom<string>((v) => Number.isInteger(Number(v)) && Number(v) >= 0, 'Enter a whole number, 0 or more.')],
  });

  const v = form.values;
  const price = Number(v.price) || 0;
  const cost = Number(v.cost) || 0;
  const gstAmount = (price * Number(v.gst)) / (100 + Number(v.gst));
  const margin = price ? price - gstAmount - cost : 0;
  const marginPct = price ? (margin / (price - gstAmount)) * 100 : 0;

  const submit = form.handleSubmit(async (vals) => {
    await new Promise((r) => setTimeout(r, 500));
    const saved: Product = {
      ...(product ?? { sold: 0, rating: 0, reviews: 0 }),
      id: product?.id ?? shop.newProductId(),
      name: vals.name.trim(),
      sku: vals.sku,
      category: vals.category,
      brand: vals.brand,
      description: vals.description,
      price: Number(vals.price),
      mrp: Number(vals.mrp || vals.price),
      cost: Number(vals.cost || 0),
      gst: Number(vals.gst),
      hsn: vals.hsn,
      stock: Number(vals.stock),
      reorder: Number(vals.reorder || 0),
      warehouse: vals.warehouse,
      status: vals.status,
      variants: variants.length ? variants : ['Default'],
      tags,
    } as Product;
    shop.saveProduct(saved);
    toast.success(product ? 'Product updated' : 'Product added', saved.name);
    navigate(`/ecommerce/products/details?id=${saved.id}`);
  });

  const cancel = async () => {
    if (await dialogs.confirm({ title: 'Discard changes?', message: 'Anything you have entered will be lost.', confirmLabel: 'Discard', tone: 'danger' })) navigate(-1);
  };

  return (
    <form noValidate onSubmit={submit}>
      <PageHeader
        title={product ? `Edit ${product.name}` : 'Add product'}
        description={product ? `SKU ${product.sku}` : 'Fill in the details shoppers see, then set price and stock.'}
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Products', to: '/ecommerce/products/list' }, { label: product ? 'Edit' : 'Add' }]}
        actions={
          <>
            <Button type="button" variant="ghost" tone="secondary" onClick={() => void cancel()}>
              Cancel
            </Button>
            <Button type="submit" icon="check" loading={form.submitting} loadingText="Saving">
              {product ? 'Save changes' : 'Save product'}
            </Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Basic details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Product name" required error={form.error('name')} className="sm:col-span-2">
                <Input {...form.bind('name')} placeholder="For example, Cotton kurta, indigo block print" />
              </Field>
              <Field label="SKU" required hint="Unique stock code" error={form.error('sku')}>
                <Input {...form.bind('sku')} placeholder="FA-1201" onChange={(e) => form.setValue('sku', e.target.value.toUpperCase())} />
              </Field>
              <Field label="Brand">
                <Select {...form.bind('brand')}>
                  {BRANDS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Description" optional hint={`${v.description.length}/600`} className="sm:col-span-2">
                <Textarea {...form.bind('description')} rows={4} maxLength={600} placeholder="Material, fit, care and what is in the box." />
              </Field>
            </div>
          </Card>

          <Card title="Images" subtitle="Up to 8 images, JPG or PNG. The first image is the cover.">
            <FileInput accept="image/*" multiple buttonLabel="Choose images" onFiles={(files) => setImages((s) => [...s, ...files.map((f) => f.name)].slice(0, 8))} />
            <ul className="mt-4 flex flex-wrap gap-3">
              <li>
                <ProductImage product={{ category: v.category, name: v.name || 'New product' }} size="lg" />
              </li>
              {images.map((n, i) => (
                <li key={n + i} className="flex w-24 flex-col items-center gap-1 text-center text-xs text-fg-muted">
                  <ProductImage product={{ category: v.category, name: n }} size="lg" className="opacity-80" />
                  <span className="w-full truncate">{n}</span>
                  <button type="button" className="text-danger-soft-fg hover:underline" onClick={() => setImages((s) => s.filter((_, k) => k !== i))}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Pricing" subtitle="Prices include GST.">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Selling price" required error={form.error('price')}>
                <InputGroup before="₹">
                  <Input {...form.bind('price')} inputMode="decimal" placeholder="0" />
                </InputGroup>
              </Field>
              <Field label="MRP" optional error={form.error('mrp')}>
                <InputGroup before="₹">
                  <Input {...form.bind('mrp')} inputMode="decimal" placeholder="0" />
                </InputGroup>
              </Field>
              <Field label="Cost price" optional hint="Not shown to shoppers" error={form.error('cost')}>
                <InputGroup before="₹">
                  <Input {...form.bind('cost')} inputMode="decimal" placeholder="0" />
                </InputGroup>
              </Field>
              <Field label="GST rate">
                <Select {...form.bind('gst')}>
                  {['0', '5', '12', '18', '28'].map((g) => (
                    <option key={g} value={g}>
                      {g}%
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="HSN code" optional error={form.error('hsn')}>
                <Input {...form.bind('hsn')} inputMode="numeric" placeholder="6211" />
              </Field>
            </div>
            {price > 0 && (
              <dl className="mt-4 grid gap-3 rounded-lg bg-surface-muted p-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-fg-muted">GST in price</dt>
                  <dd className="font-semibold text-fg tabular-nums">{inr(gstAmount, 2)}</dd>
                </div>
                <div>
                  <dt className="text-fg-muted">Profit per unit</dt>
                  <dd className={cn('font-semibold tabular-nums', margin < 0 ? 'text-danger-soft-fg' : 'text-fg')}>{cost ? inr(margin, 2) : '—'}</dd>
                </div>
                <div>
                  <dt className="text-fg-muted">Margin</dt>
                  <dd className={cn('font-semibold tabular-nums', marginPct < 0 ? 'text-danger-soft-fg' : 'text-fg')}>{cost ? `${marginPct.toFixed(1)}%` : '—'}</dd>
                </div>
              </dl>
            )}
          </Card>

          <Card title="Inventory">
            <Switch checked={trackStock} onChange={setTrackStock} label="Track stock" description="Stop selling when stock runs out." />
            {trackStock && (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <Field label="Stock on hand" error={form.error('stock')}>
                  <Input {...form.bind('stock')} type="number" min={0} />
                </Field>
                <Field label="Reorder level" hint="Warn below this">
                  <Input {...form.bind('reorder')} type="number" min={0} />
                </Field>
                <Field label="Warehouse">
                  <Select {...form.bind('warehouse')}>
                    {['Bhiwandi', 'Gurugram', 'Hosur'].map((w) => (
                      <option key={w}>{w}</option>
                    ))}
                  </Select>
                </Field>
              </div>
            )}
          </Card>

          <Card title="Variants" subtitle="Sizes, colours or pack sizes. Press Enter after each one.">
            <TagInput value={variants} onChange={setVariants} placeholder="For example S, M, L or Red, Blue" aria-label="Variants" />
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Status">
            <Field label="Visibility">
              <Select {...form.bind('status')}>
                <option value="Active">Active: on sale</option>
                <option value="Draft">Draft: hidden</option>
                <option value="Archived">Archived</option>
              </Select>
            </Field>
            <div className="mt-4">
              <Switch checked={featured} onChange={setFeatured} label="Feature on the home page" />
            </div>
          </Card>
          <Card title="Organise">
            <div className="grid gap-4">
              <Field label="Category">
                <Select {...form.bind('category')}>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Tags" optional hint="Used in search and filters">
                <TagInput value={tags} onChange={setTags} placeholder="Add a tag" />
              </Field>
            </div>
          </Card>
          {v.status === 'Active' && Number(v.stock) === 0 && (
            <Alert tone="warning" title="No stock">
              This product will show as out of stock until you add stock.
            </Alert>
          )}
        </div>
      </div>
    </form>
  );
}
