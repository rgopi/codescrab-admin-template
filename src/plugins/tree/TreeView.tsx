import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Spinner } from '@/components/feedback/Spinner';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface TreeNode {
  id: string;
  label: string;
  icon?: string;
  /** Children; leave undefined for a leaf, or set `hasChildren` and use loadChildren. */
  children?: TreeNode[];
  hasChildren?: boolean;
  disabled?: boolean;
  /** Small text at the end of the row (count, size...). */
  meta?: ReactNode;
}

export interface TreeViewProps {
  nodes: TreeNode[];
  /** 'none', 'single' (default) or 'multiple' selection by click. */
  selection?: 'none' | 'single' | 'multiple';
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Show tri-state checkboxes that cascade to children. */
  checkable?: boolean;
  checked?: string[];
  onCheckedChange?: (ids: string[]) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** Filter text: matching nodes show with their ancestors, expanded. */
  filter?: string;
  /** Load children on first expand. */
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;
  /** Called on double-click or Enter on a leaf. */
  onOpen?: (node: TreeNode) => void;
  /** Guide lines between levels. Default true. */
  lines?: boolean;
  'aria-label': string;
  className?: string;
}

interface Row {
  node: TreeNode;
  level: number;
  parent?: string;
  setSize: number;
  pos: number;
}

const leafIds = (n: TreeNode): string[] => (n.children?.length ? n.children.flatMap(leafIds) : [n.id]);

function Mark({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-warning/30 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Accessible tree: expand and collapse, single or multiple selection, cascading checkboxes, filter, lazy children and full keyboard support. */
export function TreeView({
  nodes: nodesProp,
  selection = 'single',
  selected: selectedProp,
  onSelectedChange,
  checkable,
  checked: checkedProp,
  onCheckedChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  filter = '',
  loadChildren,
  onOpen,
  lines = true,
  className,
  ...rest
}: TreeViewProps) {
  const [loaded, setLoaded] = useState<Record<string, TreeNode[]>>({});
  const [loading, setLoading] = useState<Set<string>>(new Set());
  const [innerExpanded, setInnerExpanded] = useState<string[]>(defaultExpanded);
  const [innerSelected, setInnerSelected] = useState<string[]>([]);
  const [innerChecked, setInnerChecked] = useState<string[]>([]);
  const expanded = new Set(expandedProp ?? innerExpanded);
  const selected = new Set(selectedProp ?? innerSelected);
  const checked = new Set(checkedProp ?? innerChecked);
  const [focusId, setFocusId] = useState<string | null>(null);
  const ref = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: '', t: 0 });

  // Attach lazily loaded children.
  const nodes = useMemo(() => {
    const attach = (list: TreeNode[]): TreeNode[] => list.map((n) => ({ ...n, children: loaded[n.id] ?? (n.children ? attach(n.children) : undefined) }));
    return attach(nodesProp);
  }, [nodesProp, loaded]);

  const q = filter.trim().toLowerCase();
  const matchIds = useMemo(() => {
    if (!q) return null;
    const keep = new Set<string>();
    const walk = (n: TreeNode): boolean => {
      const childHit = (n.children ?? []).map(walk).some(Boolean);
      const hit = n.label.toLowerCase().includes(q) || childHit;
      if (hit) keep.add(n.id);
      return hit;
    };
    nodes.forEach(walk);
    return keep;
  }, [nodes, q]);

  const rows: Row[] = [];
  const walkRows = (list: TreeNode[], level: number, parent?: string) => {
    const visible = matchIds ? list.filter((n) => matchIds.has(n.id)) : list;
    visible.forEach((n, i) => {
      rows.push({ node: n, level, parent, setSize: visible.length, pos: i + 1 });
      const open = matchIds ? !!n.children?.length : expanded.has(n.id);
      if (open && n.children) walkRows(n.children, level + 1, n.id);
    });
  };
  walkRows(nodes, 1);
  const byId = new Map<string, TreeNode>();
  const index = (list: TreeNode[]) => list.forEach((n) => (byId.set(n.id, n), n.children && index(n.children)));
  index(nodes);

  const current = focusId && rows.some((r) => r.node.id === focusId) ? focusId : rows[0]?.node.id;
  useEffect(() => {
    if (focusId && ref.current?.contains(document.activeElement)) (ref.current.querySelector(`[data-tree-id="${CSS.escape(focusId)}"]`) as HTMLElement | null)?.focus();
  }, [focusId]);

  const setExpanded = (ids: Set<string>) => {
    const arr = [...ids];
    setInnerExpanded(arr);
    onExpandedChange?.(arr);
  };
  const isBranch = (n: TreeNode) => !!n.children?.length || (!!n.hasChildren && !loaded[n.id]);
  const toggle = async (n: TreeNode, open = !expanded.has(n.id)) => {
    const next = new Set(expanded);
    if (open) next.add(n.id);
    else next.delete(n.id);
    setExpanded(next);
    if (open && n.hasChildren && !n.children?.length && !loaded[n.id] && loadChildren) {
      setLoading((s) => new Set(s).add(n.id));
      try {
        const kids = await loadChildren(n);
        setLoaded((l) => ({ ...l, [n.id]: kids }));
      } finally {
        setLoading((s) => {
          const c = new Set(s);
          c.delete(n.id);
          return c;
        });
      }
    }
  };

  const select = (n: TreeNode, additive: boolean) => {
    if (selection === 'none' || n.disabled) return;
    let next: string[];
    if (selection === 'multiple' && additive) next = selected.has(n.id) ? [...selected].filter((x) => x !== n.id) : [...selected, n.id];
    else next = [n.id];
    setInnerSelected(next);
    onSelectedChange?.(next);
  };

  const checkState = (n: TreeNode): boolean | 'mixed' => {
    const leaves = leafIds(n);
    const on = leaves.filter((id) => checked.has(id)).length;
    return on === 0 ? false : on === leaves.length ? true : 'mixed';
  };
  const toggleCheck = (n: TreeNode) => {
    if (n.disabled) return;
    const leaves = leafIds(n);
    const state = checkState(n);
    const next = new Set(checked);
    leaves.forEach((id) => (state === true ? next.delete(id) : next.add(id)));
    const arr = [...next];
    setInnerChecked(arr);
    onCheckedChange?.(arr);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const i = rows.findIndex((r) => r.node.id === current);
    const row = rows[i];
    if (!row) return;
    const n = row.node;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const right = rtl ? 'ArrowLeft' : 'ArrowRight';
    const left = rtl ? 'ArrowRight' : 'ArrowLeft';
    const go = (j: number) => rows[j] && setFocusId(rows[j]!.node.id);
    switch (e.key) {
      case 'ArrowDown':
        go(i + 1);
        break;
      case 'ArrowUp':
        go(i - 1);
        break;
      case 'Home':
        go(0);
        break;
      case 'End':
        go(rows.length - 1);
        break;
      case right:
        if (isBranch(n) && !expanded.has(n.id) && !matchIds) void toggle(n, true);
        else if (isBranch(n)) go(i + 1);
        break;
      case left:
        if (isBranch(n) && expanded.has(n.id) && !matchIds) void toggle(n, false);
        else if (row.parent) setFocusId(row.parent);
        break;
      case 'Enter':
        if (isBranch(n)) void toggle(n);
        else {
          select(n, e.ctrlKey || e.metaKey);
          onOpen?.(n);
        }
        break;
      case ' ':
        if (checkable) toggleCheck(n);
        else select(n, true);
        break;
      case '*': {
        const sibs = rows.filter((r) => r.parent === row.parent && isBranch(r.node)).map((r) => r.node.id);
        setExpanded(new Set([...expanded, ...sibs]));
        break;
      }
      default:
        if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {
          const now = Date.now();
          typeahead.current.text = (now - typeahead.current.t > 600 ? '' : typeahead.current.text) + e.key.toLowerCase();
          typeahead.current.t = now;
          const order = [...rows.slice(i + 1), ...rows.slice(0, i + 1)];
          const hit = order.find((r) => r.node.label.toLowerCase().startsWith(typeahead.current.text));
          if (hit) setFocusId(hit.node.id);
          break;
        }
        return;
    }
    e.preventDefault();
  };

  if (!rows.length) return <p className={cn('px-2 py-3 text-sm text-fg-muted', className)}>{q ? 'Nothing matches the filter.' : 'Empty.'}</p>;

  return (
    <ul ref={ref} role="tree" aria-label={rest['aria-label']} aria-multiselectable={selection === 'multiple' || undefined} onKeyDown={onKeyDown} className={cn('text-sm', className)}>
      {rows.map(({ node: n, level, setSize, pos }) => {
        const branch = isBranch(n);
        const open = matchIds ? !!n.children?.length : expanded.has(n.id);
        const cs = checkable ? checkState(n) : false;
        return (
          <li
            key={n.id}
            role="treeitem"
            data-tree-id={n.id}
            aria-level={level}
            aria-setsize={setSize}
            aria-posinset={pos}
            aria-expanded={branch ? open : undefined}
            aria-selected={selection !== 'none' ? selected.has(n.id) : undefined}
            aria-checked={checkable ? cs : undefined}
            aria-disabled={n.disabled || undefined}
            aria-busy={loading.has(n.id) || undefined}
            tabIndex={n.id === current ? 0 : -1}
            onFocus={() => setFocusId(n.id)}
            onClick={(e) => {
              setFocusId(n.id);
              if (branch && (selection === 'none' || e.detail === 2)) void toggle(n);
              select(n, e.ctrlKey || e.metaKey);
            }}
            onDoubleClick={() => !branch && onOpen?.(n)}
            className={cn(
              'relative flex cursor-pointer items-center gap-1.5 rounded-md py-1 pe-2 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/50',
              selected.has(n.id) ? 'bg-primary-soft text-primary-soft-fg' : 'text-fg hover:bg-surface-muted',
              n.disabled && 'cursor-not-allowed opacity-50',
            )}
            style={{ paddingInlineStart: (level - 1) * 18 + 4 }}
          >
            {lines &&
              Array.from({ length: level - 1 }, (_, k) => <span key={k} aria-hidden="true" className="absolute top-0 bottom-0 w-px bg-border" style={{ insetInlineStart: k * 18 + 13 }} />)}
            <span
              aria-hidden="true"
              onClick={(e) => {
                if (!branch) return;
                e.stopPropagation();
                void toggle(n);
              }}
              className={cn('grid size-5 shrink-0 place-items-center rounded text-fg-subtle', branch && 'hover:bg-border hover:text-fg')}
            >
              {loading.has(n.id) ? <Spinner size="sm" label="" /> : branch && <Icon name="chevron-right" size={14} className={cn('transition-transform rtl:rotate-180', open && 'rotate-90 rtl:rotate-90')} />}
            </span>
            {checkable && (
              <span
                aria-hidden="true"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCheck(n);
                }}
                className={cn('grid size-4 shrink-0 place-items-center rounded border', cs ? 'border-primary bg-primary text-on-primary' : 'border-border-strong bg-surface')}
              >
                {cs === true && <Icon name="check" size={12} strokeWidth={3} />}
                {cs === 'mixed' && <span className="h-0.5 w-2 rounded bg-on-primary" />}
              </span>
            )}
            {(n.icon || branch) && <Icon name={n.icon === 'folder' && open ? 'folder-open' : (n.icon ?? (open ? 'folder-open' : 'folder'))} size={17} className={cn('shrink-0', selected.has(n.id) ? '' : branch || n.icon === 'folder' ? 'text-warning' : 'text-fg-muted')} />}
            <span className="min-w-0 flex-1 truncate">
              <Mark text={n.label} q={filter.trim()} />
            </span>
            {n.meta && <span className="shrink-0 text-xs text-fg-subtle">{n.meta}</span>}
          </li>
        );
      })}
    </ul>
  );
}
