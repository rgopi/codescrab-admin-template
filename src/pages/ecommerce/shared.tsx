/**
 * Building blocks shared by the e-commerce pages.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown, type MenuEntry } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { createStore, useStore, type Store } from '@/utilities/store';
import { softStatic, type Tone } from '@/utilities/tones';
import { inr } from '../dashboards/kit';
import { categoryById, type OrderStatus, type PaymentStatus, type Product } from './data';

/* ------------------------------------------------------------ product image */

const SIZES = { xs: 'size-8 rounded-md', sm: 'size-10 rounded-lg', md: 'size-14 rounded-lg', lg: 'size-24 rounded-xl', xl: 'aspect-square w-full rounded-card' } as const;
const ICON_SIZE = { xs: 16, sm: 18, md: 26, lg: 40, xl: 72 } as const;

/**
 * Placeholder product picture: the category icon on a tinted tile.
 * Swap for <img src={product.image}> once you have photos.
 */
export function ProductImage({ product, size = 'sm', className }: { product: Pick<Product, 'category' | 'name'>; size?: keyof typeof SIZES; className?: string }) {
  const c = categoryById(product.category);
  return (
    <span role="img" aria-label={product.name} className={cn('grid shrink-0 place-items-center', SIZES[size], softStatic[c.tone], className)}>
      <Icon name={c.icon} size={ICON_SIZE[size]} />
    </span>
  );
}

/** Price with the MRP struck through and the percentage off. */
export function Price({ price, mrp, className }: { price: number; mrp?: number; className?: string }) {
  const off = mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  return (
    <span className={cn('inline-flex flex-wrap items-baseline gap-x-1.5', className)}>
      <span className="font-semibold text-fg tabular-nums">{inr(price)}</span>
      {off > 0 && (
        <>
          <span className="text-xs text-fg-subtle line-through tabular-nums">
            <span className="sr-only">MRP </span>
            {inr(mrp!)}
          </span>
          <span className="text-xs font-medium text-success-soft-fg">{off}% off</span>
        </>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ badges */

export const ORDER_TONE: Record<OrderStatus, Tone> = {
  Pending: 'warning',
  Processing: 'info',
  Shipped: 'primary',
  'Out for delivery': 'primary',
  Delivered: 'success',
  Cancelled: 'danger',
  Returned: 'secondary',
};
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge tone={ORDER_TONE[status]} dot>
      {status}
    </Badge>
  );
}
const PAY_TONE: Record<PaymentStatus, Tone> = { Paid: 'success', Pending: 'warning', Refunded: 'secondary', Failed: 'danger' };
export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge tone={PAY_TONE[status]} variant="outline">
      {status}
    </Badge>
  );
}

/** Generic status badge with a tone map. */
export function ToneBadge({ value, tones }: { value: string; tones: Record<string, Tone> }) {
  return (
    <Badge tone={tones[value] ?? 'secondary'} dot>
      {value}
    </Badge>
  );
}

/* ------------------------------------------------------- definition list */

export function InfoList({ items, className }: { items: [ReactNode, ReactNode][]; className?: string }) {
  return (
    <dl className={cn('grid gap-2.5 text-sm', className)}>
      {items.map(([k, v], i) => (
        <div key={i} className="flex justify-between gap-4">
          <dt className="text-fg-muted">{k}</dt>
          <dd className="text-end font-medium text-fg">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export const statGrid = 'mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4';

/* -------------------------------------------------------- entity manager */

export type FieldDef<T> = {
  key: keyof T & string;
  label: string;
  type?: 'text' | 'number' | 'select' | 'textarea' | 'switch' | 'date' | 'color';
  options?: string[];
  required?: boolean;
  hint?: string;
  placeholder?: string;
  /** Spread across both columns of the form. */
  wide?: boolean;
};

export interface EntityManagerProps<T extends { id: string }> {
  title: string;
  description: string;
  /** Singular noun, such as "coupon". */
  noun: string;
  icon: string;
  /** First rows, when the page keeps its own list. */
  initial?: T[];
  /** Shared list, when other pages use the same records. */
  store?: Store<T[]>;
  /** More entries in the menu of each row. */
  rowActions?: (row: T) => MenuEntry[];
  columns: DataColumn<T>[];
  fields: FieldDef<T>[];
  /** Values for a new record. */
  blank: Omit<T, 'id'>;
  stats?: (rows: T[]) => { label: string; value: string; icon: string; tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info' }[];
  /** Extra check before saving; return an error to show. */
  validate?: (row: T, rows: T[]) => string | undefined;
  /** Content above the table, such as cards. */
  before?: (rows: T[]) => ReactNode;
  exportFileName?: string;
  /** Inside a tab of another page: a small heading instead of the page header. */
  embedded?: boolean;
}

/**
 * A complete list page for simple records: stats, searchable table with
 * export, and add, edit and delete through a modal form. Used by categories,
 * brands, coupons, gift cards, shipping zones and similar pages.
 */
export function EntityManager<T extends { id: string }>({ title, description, noun, icon, initial = [], store, rowActions, columns, fields, blank, stats, validate, before, exportFileName, embedded }: EntityManagerProps<T>) {
  const toast = useToast();
  const dialogs = useDialogs();
  const [list] = useState(() => store ?? createStore<T[]>(initial));
  const rows = useStore(list);
  const setRows = (change: (rows: T[]) => T[]) => list.set(change(list.get()));
  const [editing, setEditing] = useState<T | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isNew = editing ? !rows.some((r) => r.id === editing.id) : false;

  const open = (row?: T) => {
    setErrors({});
    setEditing(row ? { ...row } : ({ ...blank, id: `new-${Date.now()}` } as T));
  };
  const remove = async (gone: T[], clear?: () => void) => {
    const what = gone.length === 1 ? `this ${noun}` : `${gone.length} ${noun}s`;
    if (!(await dialogs.confirm({ title: `Delete ${what}?`, message: 'This cannot be undone.', confirmLabel: 'Delete' }))) return;
    setRows((r) => r.filter((x) => !gone.includes(x)));
    clear?.();
    toast.success(`Deleted ${what}`);
  };
  const save = () => {
    if (!editing) return;
    const errs: Record<string, string> = {};
    for (const f of fields) {
      const v = editing[f.key] as unknown;
      if (f.required && (v === '' || v === undefined || v === null)) errs[f.key] = `Enter the ${f.label.toLowerCase()}.`;
      if (f.type === 'number' && v !== '' && Number.isNaN(Number(v))) errs[f.key] = 'Enter a number.';
    }
    const custom = !Object.keys(errs).length && validate?.(editing, rows.filter((r) => r.id !== editing.id));
    if (custom) errs._ = custom;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setRows((r) => (isNew ? [editing, ...r] : r.map((x) => (x.id === editing.id ? editing : x))));
    toast.success(isNew ? `${noun[0]!.toUpperCase() + noun.slice(1)} added` : 'Changes saved');
    setEditing(null);
  };
  const setField = (k: string, v: unknown) => setEditing((e) => (e ? ({ ...e, [k]: v } as T) : e));

  const allColumns = useMemo<DataColumn<T>[]>(
    () => [
      ...columns,
      {
        key: '_actions',
        header: 'Actions',
        align: 'end',
        exportable: false,
        cell: (row) => (
          <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="inline-flex">
            <Dropdown
              placement="bottom-end"
              items={[
                { id: 'edit', label: 'Edit', icon: 'edit', onSelect: () => open(row) },
                { id: 'dup', label: 'Duplicate', icon: 'copy', onSelect: () => open({ ...row, id: `new-${Date.now()}` }) },
                ...(rowActions?.(row) ?? []),
                { type: 'divider', id: 'd' },
                { id: 'delete', label: 'Delete', icon: 'trash', danger: true, onSelect: () => void remove([row]) },
              ]}
              trigger={(p) => (
                <button type="button" {...p} aria-label={`Actions for this ${noun}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
                  <Icon name="dots-vertical" size={16} />
                </button>
              )}
            />
          </span>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [columns, rowActions],
  );

  return (
    <>
      {embedded ? (
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-fg">{title}</h2>
            <p className="text-sm text-fg-muted">{description}</p>
          </div>
          <Button icon="plus" onClick={() => open()}>
            Add {noun}
          </Button>
        </div>
      ) : (
        <PageHeader
          title={title}
          description={description}
          actions={
            <Button icon="plus" onClick={() => open()}>
              Add {noun}
            </Button>
          }
        />
      )}
      {stats && (
        <div className={statGrid}>
          {stats(rows).map((s) => (
            <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} tone={s.tone} />
          ))}
        </div>
      )}
      {before?.(rows)}
      <DataTable
        data={rows}
        columns={allColumns}
        rowKey={(r) => r.id}
        searchable
        selectable
        defaultPageSize={10}
        exportFileName={exportFileName ?? `${noun}s`}
        onRowClick={(r) => open(r)}
        emptyMessage={`No ${noun}s yet.`}
        bulkActions={(sel, clear) => (
          <Button size="sm" variant="outline" tone="danger" icon="trash" onClick={() => void remove(sel, clear)}>
            Delete
          </Button>
        )}
      />
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        size="lg"
        title={isNew ? `Add ${noun}` : `Edit ${noun}`}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button icon={icon} onClick={save}>
              {isNew ? `Add ${noun}` : 'Save changes'}
            </Button>
          </>
        }
      >
        {editing && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
            className="grid gap-4 sm:grid-cols-2"
          >
            {errors._ && <p role="alert" className="text-sm text-danger-soft-fg sm:col-span-2">{errors._}</p>}
            {fields.map((f) => {
              const v = editing[f.key] as unknown;
              const common = { invalid: !!errors[f.key], placeholder: f.placeholder };
              return f.type === 'switch' ? (
                <div key={f.key} className={cn('flex items-end', f.wide && 'sm:col-span-2')}>
                  <Switch checked={!!v} onChange={(x) => setField(f.key, x)} label={f.label} description={f.hint} />
                </div>
              ) : (
                <Field key={f.key} label={f.label} required={f.required} hint={f.hint} error={errors[f.key]} className={cn(f.wide && 'sm:col-span-2')}>
                  {f.type === 'select' ? (
                    <Select value={String(v ?? '')} onChange={(e) => setField(f.key, e.target.value)} {...common}>
                      {f.options!.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </Select>
                  ) : f.type === 'textarea' ? (
                    <Textarea value={String(v ?? '')} onChange={(e) => setField(f.key, e.target.value)} rows={3} {...common} />
                  ) : (
                    <Input
                      type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'color' ? 'color' : 'text'}
                      value={String(v ?? '')}
                      onChange={(e) => setField(f.key, f.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)}
                      {...common}
                    />
                  )}
                </Field>
              );
            })}
            <button type="submit" hidden />
          </form>
        )}
      </Modal>
    </>
  );
}

/** Small icon tile used in list cells. */
export function IconTile({ icon, tone = 'primary', className }: { icon: string; tone?: Tone; className?: string }) {
  return (
    <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg', softStatic[tone], className)}>
      <Icon name={icon} size={18} />
    </span>
  );
}
