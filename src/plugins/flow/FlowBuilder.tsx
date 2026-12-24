import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Icon } from '@/icons/Icon';
import type { FilterField, FilterFieldType } from '@/plugins/filters/filter';
import { FilterBuilder } from '@/plugins/filters/FilterBuilder';
import { cn } from '@/utilities/cn';
import { softStatic, type StatusTone } from '@/utilities/tones';
import { acceptsInput, connect, edgePath, HEAD_H, newBranch, newNode, NODE_TYPES, NODE_W, nodeHeight, PORT_H, portPoint, portsOf, removeNode, runFlow, typeInfo, updateNode, validateFlow, type Flow, type FlowNode, type FlowNodeType } from './flow';

export interface FlowBuilderProps {
  value: Flow;
  onChange: (flow: Flow) => void;
  /** Height of the drawing area in pixels. */
  height?: number;
  minimap?: boolean;
  /** Extra buttons in the toolbar, such as "Save". */
  actions?: ReactNode;
  className?: string;
}

const KIND: Record<FlowNodeType, StatusTone> = { start: 'success', end: 'danger', task: 'primary', decision: 'warning', io: 'info', approval: 'secondary', delay: 'secondary', note: 'warning' };
type Selection = { kind: 'node' | 'edge'; id: string } | null;
type View = { x: number; y: number; k: number };
type Drag =
  | { kind: 'pan'; x: number; y: number; view: View; moved: boolean }
  | { kind: 'node'; id: string; x: number; y: number; from: [number, number]; moved: boolean }
  | { kind: 'link'; from: string; port: string; x: number; y: number; moved: boolean };
const clampZoom = (k: number) => Math.min(2, Math.max(0.3, k));


/** Flowchart editor: add, move and connect steps, set rules for each path, check for mistakes and try it with sample values. */
export function FlowBuilder({ value: flow, onChange, height = 520, minimap = true, actions, className }: FlowBuilderProps) {
  const canvas = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ x: 20, y: 20, k: 1 });
  const [size, setSize] = useState({ w: 800, h: height });
  const [selected, setSelected] = useState<Selection>(null);
  const [moving, setMoving] = useState<{ id: string; x: number; y: number } | null>(null);
  const [link, setLink] = useState<{ from: string; port: string; to: [number, number] } | null>(null);
  const [message, setMessage] = useState('');
  const [panel, setPanel] = useState<'edit' | 'test'>('edit');
  const [path, setPath] = useState<{ nodes: string[]; ports: string[] } | null>(null);
  const [past, setPast] = useState<Flow[]>([]);
  const [future, setFuture] = useState<Flow[]>([]);
  const drag = useRef<Drag | null>(null);
  const own = useRef<Flow>(flow);
  const lastEdit = useRef<{ key: string; at: number }>({ key: '', at: 0 });

  // A flow loaded from outside starts a new history.
  useEffect(() => {
    if (own.current === flow) return;
    own.current = flow;
    setPast([]);
    setFuture([]);
    setSelected(null);
    setPath(null);
  }, [flow]);
  const emit = (next: Flow) => {
    own.current = next;
    onChange(next);
    setPath(null);
  };
  /** `key` joins quick edits of one field, such as typing, into one undo step. */
  const commit = (next: Flow, key = '') => {
    if (next === flow) return;
    const now = Date.now();
    const joined = key && key === lastEdit.current.key && now - lastEdit.current.at < 1000;
    lastEdit.current = { key, at: now };
    if (!joined) setPast((p) => [...p.slice(-49), flow]);
    setFuture([]);
    emit(next);
  };
  const undo = () => {
    const prev = past.at(-1);
    if (!prev) return;
    setPast(past.slice(0, -1));
    setFuture([flow, ...future]);
    lastEdit.current = { key: '', at: 0 };
    emit(prev);
  };
  const redo = () => {
    const next = future[0];
    if (!next) return;
    setFuture(future.slice(1));
    setPast([...past, flow]);
    emit(next);
  };

  const nodes = moving ? flow.nodes.map((n) => (n.id === moving.id ? { ...n, x: moving.x, y: moving.y } : n)) : flow.nodes;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const issues = useMemo(() => validateFlow(flow), [flow]);
  const node = selected?.kind === 'node' ? byId.get(selected.id) : undefined;
  const edge = selected?.kind === 'edge' ? flow.edges.find((e) => e.id === selected.id) : undefined;

  const bounds = useCallback((list: FlowNode[]) => {
    if (!list.length) return { x: 0, y: 0, w: 400, h: 200 };
    const x = Math.min(...list.map((n) => n.x));
    const y = Math.min(...list.map((n) => n.y));
    return { x, y, w: Math.max(...list.map((n) => n.x + NODE_W)) - x, h: Math.max(...list.map((n) => n.y + nodeHeight(n))) - y };
  }, []);
  const fit = useCallback(() => {
    const el = canvas.current;
    if (!el) return;
    const b = bounds(own.current.nodes);
    const k = clampZoom(Math.min((el.clientWidth - 60) / b.w, (el.clientHeight - 60) / b.h, 1.1));
    setView({ k, x: (el.clientWidth - b.w * k) / 2 - b.x * k, y: (el.clientHeight - b.h * k) / 2 - b.y * k });
  }, [bounds]);
  const zoomAt = useCallback((factor: number, cx?: number, cy?: number) => {
    const el = canvas.current;
    if (!el) return;
    const px = cx ?? el.clientWidth / 2;
    const py = cy ?? el.clientHeight / 2;
    setView((v) => {
      const k = clampZoom(v.k * factor);
      return { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k };
    });
  }, []);

  useLayoutEffect(() => {
    const el = canvas.current!;
    fit();
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    // Plain scrolling keeps moving the page; Ctrl or a trackpad pinch zooms.
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener('wheel', wheel);
    };
  }, [fit, zoomAt]);

  const at = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return [(e.clientX - r.left - view.x) / view.k, (e.clientY - r.top - view.y) / view.k];
  };
  const nodeUnder = (e: { clientX: number; clientY: number }) => (document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-flow-node]') as HTMLElement | null)?.dataset.flowNode;
  const finishLink = (from: string, port: string, to: string | undefined) => {
    setLink(null);
    if (!to) return setMessage('');
    const target = byId.get(to);
    const next = connect(flow, from, port, to);
    if (next === flow) return setMessage(from === to ? 'A step cannot lead to itself.' : `Nothing can lead to a ${target ? typeInfo(target.type).label.toLowerCase() : 'step'}.`);
    commit(next);
    setMessage(`"${byId.get(from)?.label}" now leads to "${target?.label}".`);
  };

  const onDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    const el = e.target as HTMLElement;
    if (el.closest('[data-flow-ui]')) return;
    const port = el.closest<HTMLElement>('[data-flow-port]');
    const id = el.closest<HTMLElement>('[data-flow-node]')?.dataset.flowNode;
    if (link) {
      // Second press of "press a dot, then press a step".
      finishLink(link.from, link.port, id);
      return;
    }
    if (port && id) drag.current = { kind: 'link', from: id, port: port.dataset.flowPort!, x: e.clientX, y: e.clientY, moved: false };
    else if (id) {
      const n = byId.get(id)!;
      drag.current = { kind: 'node', id, x: e.clientX, y: e.clientY, from: [n.x, n.y], moved: false };
      setSelected({ kind: 'node', id });
      setPanel('edit');
    } else if (!el.closest('[data-flow-edge]')) drag.current = { kind: 'pan', x: e.clientX, y: e.clientY, view, moved: false };
    if (drag.current) canvas.current!.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d) {
      if (link) setLink({ ...link, to: at(e) });
      return;
    }
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    if (d.kind === 'pan') setView({ ...d.view, x: d.view.x + dx, y: d.view.y + dy });
    else if (d.kind === 'node') setMoving({ id: d.id, x: Math.round((d.from[0] + dx / view.k) / 10) * 10, y: Math.round((d.from[1] + dy / view.k) / 10) * 10 });
    else setLink({ from: d.from, port: d.port, to: at(e) });
  };
  const onUp = (e: ReactPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.kind === 'pan' && !d.moved) setSelected(null);
    if (d.kind === 'node' && moving) {
      commit(updateNode(flow, d.id, { x: moving.x, y: moving.y }));
      setMoving(null);
    }
    if (d.kind === 'link') {
      if (d.moved) finishLink(d.from, d.port, nodeUnder(e));
      else {
        setLink({ from: d.from, port: d.port, to: at(e) });
        setMessage('Now press the step it should lead to, or Escape to stop.');
      }
    }
  };
  const cancelDrag = () => {
    drag.current = null;
    setMoving(null);
    setLink(null);
  };

  const add = (type: FlowNodeType) => {
    // Continue from the selected step when it has a free path, otherwise use the middle of the view.
    const free = node && acceptsInput({ type } as FlowNode) ? portsOf(node).find((p) => !flow.edges.some((e) => e.from === node.id && e.port === p.id)) : undefined;
    let x = node && free ? node.x + NODE_W + 60 : (size.w / 2 - view.x) / view.k - NODE_W / 2;
    let y = node && free ? node.y : (size.h / 2 - view.y) / view.k - HEAD_H / 2;
    x = Math.round(x / 10) * 10;
    y = Math.round(y / 10) * 10;
    while (flow.nodes.some((n) => Math.abs(n.x - x) < NODE_W && y < n.y + nodeHeight(n) + 10 && y + HEAD_H + 10 > n.y)) y += 40;
    const made = newNode(type, x, y);
    let next: Flow = { ...flow, nodes: [...flow.nodes, made] };
    if (node && free) next = connect(next, node.id, free.id, made.id);
    commit(next);
    setSelected({ kind: 'node', id: made.id });
    setPanel('edit');
    setMessage(node && free ? `${typeInfo(type).label} added after "${node.label}".` : `${typeInfo(type).label} added.`);
  };
  const removeSelected = () => {
    if (node) {
      commit(removeNode(flow, node.id));
      setMessage(`"${node.label}" was removed. Undo brings it back.`);
    } else if (edge) commit({ ...flow, edges: flow.edges.filter((x) => x.id !== edge.id) });
    setSelected(null);
  };
  const onKey = (e: KeyboardEvent) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    } else if (mod && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      redo();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
      e.preventDefault();
      removeSelected();
      canvas.current?.focus();
    } else if (e.key === 'Escape') {
      if (link) cancelDrag();
      else setSelected(null);
    } else if (node && e.key.startsWith('Arrow')) {
      e.preventDefault();
      const s = e.shiftKey ? 50 : 10;
      commit(updateNode(flow, node.id, { x: node.x + (e.key === 'ArrowRight' ? s : e.key === 'ArrowLeft' ? -s : 0), y: node.y + (e.key === 'ArrowDown' ? s : e.key === 'ArrowUp' ? -s : 0) }), `move-${node.id}`);
    }
  };
  const show = (id: string) => {
    const n = byId.get(id);
    if (!n) return;
    setSelected({ kind: 'node', id });
    setPanel('edit');
    setView((v) => ({ ...v, x: size.w / 2 - (n.x + NODE_W / 2) * v.k, y: size.h / 2 - (n.y + nodeHeight(n) / 2) * v.k }));
  };

  const area = bounds(nodes);
  const mapScale = Math.min(150 / (area.w + 80), 90 / (area.h + 80));
  const badNodes = new Set(issues.map((i) => i.node));
  const tool = (label: string, icon: string, onClick: () => void, disabled?: boolean) => <Button size="sm" variant="ghost" tone="secondary" icon={icon} iconOnly aria-label={label} title={label} disabled={disabled} onClick={onClick} />;

  return (
    <div className={cn('overflow-hidden rounded-card border border-border bg-surface', className)}>
      <div className="flex flex-wrap items-center gap-1 border-b border-border p-2">
        <div role="toolbar" aria-label="Add a step" className="flex flex-wrap gap-1">
          {NODE_TYPES.map((t) => <Button key={t.type} size="sm" variant="ghost" tone="secondary" icon={t.icon} aria-label={`Add ${t.label.toLowerCase()}`} onClick={() => add(t.type)}>{t.label}</Button>)}
        </div>
        <div role="toolbar" aria-label="View and history" className="ms-auto flex flex-wrap items-center gap-1">
          {tool('Undo', 'undo', undo, !past.length)}
          {tool('Redo', 'redo', redo, !future.length)}
          {tool('Zoom out', 'zoom-out', () => zoomAt(0.8))}
          <span className="w-11 text-center text-xs text-fg-muted tabular-nums">{Math.round(view.k * 100)}%</span>
          {tool('Zoom in', 'zoom-in', () => zoomAt(1.25))}
          {tool('Fit to screen', 'maximize', fit)}
          {actions}
        </div>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div
          ref={canvas}
          dir="ltr"
          role="group"
          tabIndex={-1}
          aria-label={`Flowchart "${flow.name}", ${flow.nodes.length} steps`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={cancelDrag}
          onKeyDown={onKey}
          className={cn('relative touch-none overflow-hidden bg-surface-muted outline-none select-none', link ? 'cursor-crosshair' : 'cursor-grab')}
          style={{ height, backgroundImage: 'radial-gradient(var(--color-border-strong) 1px, transparent 1px)', backgroundSize: `${20 * view.k}px ${20 * view.k}px`, backgroundPosition: `${view.x}px ${view.y}px` }}
        >
          <div className="absolute top-0 left-0 origin-top-left" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
            <svg className="pointer-events-none absolute top-0 left-0 overflow-visible" width="1" height="1" aria-hidden="true">
              <defs>
                {['border-strong', 'primary'].map((c) => <marker key={c} id={`flow-arrow-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={c === 'primary' ? 'var(--color-primary)' : 'var(--color-fg-subtle)'} /></marker>)}
              </defs>
              {flow.edges.map((e) => {
                const a = byId.get(e.from);
                const b = byId.get(e.to);
                if (!a || !b) return null;
                const on = edge?.id === e.id || !!path?.ports.includes(`${e.from}:${e.port}`);
                const d = edgePath(portPoint(a, e.port), portPoint(b, 'in'));
                return (
                  <g key={e.id} data-flow-edge className="pointer-events-auto cursor-pointer" onClick={() => { setSelected({ kind: 'edge', id: e.id }); setPanel('edit'); canvas.current?.focus(); }}>
                    <path d={d} fill="none" stroke="transparent" strokeWidth={16} />
                    <path d={d} fill="none" stroke={on ? 'var(--color-primary)' : 'var(--color-fg-subtle)'} strokeWidth={on ? 3 : 1.75} markerEnd={`url(#flow-arrow-${on ? 'primary' : 'border-strong'})`} />
                  </g>
                );
              })}
              {link && byId.get(link.from) && <path d={edgePath(portPoint(byId.get(link.from)!, link.port), link.to)} fill="none" stroke="var(--color-primary)" strokeWidth={2} strokeDasharray="6 5" />}
            </svg>
            {nodes.map((n) => {
              const on = node?.id === n.id;
              const walked = path?.nodes.includes(n.id);
              const ports = portsOf(n);
              return (
                <div
                  key={n.id}
                  data-flow-node={n.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  aria-label={`${typeInfo(n.type).label}: ${n.label || 'no name'}${badNodes.has(n.id) ? ', needs attention' : ''}`}
                  onFocus={() => !drag.current && !link && setSelected({ kind: 'node', id: n.id })}
                  className={cn('absolute cursor-move rounded-card border-2 text-start shadow-card outline-none', n.type === 'note' ? 'bg-warning-soft' : 'bg-surface', on ? 'border-primary ring-4 ring-primary/20' : walked ? 'border-primary' : badNodes.has(n.id) ? 'border-warning' : 'border-border-strong')}
                  style={{ left: n.x, top: n.y, width: NODE_W, height: nodeHeight(n) }}
                >
                  <div className="flex items-center gap-2.5 px-2.5" style={{ height: HEAD_H - 4 }}>
                    <span className={cn('grid size-8 shrink-0 place-items-center rounded-control', softStatic[KIND[n.type]])}><Icon name={typeInfo(n.type).icon} size={17} /></span>
                    <span className="min-w-0 flex-1">
                      <span className={cn('text-[0.8125rem] leading-4 font-semibold', n.type === 'note' ? 'line-clamp-3 text-xs font-medium text-warning-soft-fg' : 'line-clamp-2 text-fg')}>{n.label || 'No name'}</span>
                      {n.type !== 'note' && n.label.length < 24 && <span className="block truncate text-[0.6875rem] text-fg-muted">{n.type === 'approval' ? n.approver || 'Nobody yet' : n.type === 'delay' && n.wait ? `${n.wait.amount} ${n.wait.unit}` : n.text || typeInfo(n.type).label}</span>}
                    </span>
                  </div>
                  {ports[0] && ports[0].id !== 'out' && ports.map((p) => <p key={p.id} className="truncate border-t border-border px-3 text-end text-xs leading-7 text-fg-muted" style={{ height: PORT_H }}>{p.label || 'No name'}</p>)}
                  {acceptsInput(n) && <span aria-hidden="true" className="absolute size-3 rounded-full border-2 border-border-strong bg-surface" style={{ left: -8, top: HEAD_H / 2 - 8 }} />}
                  {ports.map((p) => (
                    <span key={p.id} data-flow-port={p.id} title={`Drag to connect "${p.label}"`} className="absolute grid size-6 cursor-crosshair place-items-center" style={{ left: NODE_W - 14, top: portPoint(n, p.id)[1] - n.y - 14 }}>
                      <span className={cn('size-3.5 rounded-full border-2 border-surface bg-primary transition-transform hover:scale-125', link?.from === n.id && link.port === p.id && 'scale-125')} />
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
          {minimap && flow.nodes.length > 0 && (
            <svg data-flow-ui aria-hidden="true" width={(area.w + 80) * mapScale} height={(area.h + 80) * mapScale} className="absolute right-3 bottom-3 hidden cursor-pointer rounded-control border border-border bg-surface/90 sm:block" onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / mapScale + area.x - 40; const y = (e.clientY - r.top) / mapScale + area.y - 40; setView((v) => ({ ...v, x: size.w / 2 - x * v.k, y: size.h / 2 - y * v.k })); }}>
              <g transform={`scale(${mapScale}) translate(${40 - area.x} ${40 - area.y})`}>
                {nodes.map((n) => <rect key={n.id} x={n.x} y={n.y} width={NODE_W} height={nodeHeight(n)} rx={14} fill={n.id === node?.id ? 'var(--color-primary)' : 'var(--color-fg-subtle)'} opacity={0.6} />)}
                <rect x={-view.x / view.k} y={-view.y / view.k} width={size.w / view.k} height={size.h / view.k} fill="none" stroke="var(--color-primary)" strokeWidth={2 / mapScale} />
              </g>
            </svg>
          )}
        </div>
        <aside aria-label="Flow settings" className="max-h-[36rem] overflow-y-auto border-t border-border p-4 lg:max-h-none lg:border-s lg:border-t-0" style={{ height: 'auto', maxHeight: Math.max(height, 480) }}>
          <div role="group" aria-label="Panel" className="mb-4 grid grid-cols-2 gap-1 rounded-control bg-surface-muted p-1">
            {(['edit', 'test'] as const).map((p) => <button key={p} type="button" aria-pressed={panel === p} onClick={() => setPanel(p)} className={cn('rounded-control px-3 py-1.5 text-sm font-medium', panel === p ? 'bg-surface text-fg shadow-xs' : 'text-fg-muted hover:text-fg')}>{p === 'edit' ? 'Settings' : 'Try it'}</button>)}
          </div>
          {panel === 'test' ? (
            <TestPanel flow={flow} issues={issues.length} onPath={(p) => setPath(p)} onShow={show} />
          ) : node ? (
            <NodePanel key={node.id} flow={flow} node={node} onChange={(patch, key) => commit(updateNode(flow, node.id, patch), key && `${node.id}-${key}`)} onConnect={(port, to) => commit(connect(flow, node.id, port, to))} onRemove={removeSelected} />
          ) : edge ? (
            <div className="grid gap-3">
              <h3 className="font-semibold text-fg">Connection</h3>
              <p className="text-sm text-fg-muted">From <b className="text-fg">{byId.get(edge.from)?.label}</b> ({portsOf(byId.get(edge.from)!).find((p) => p.id === edge.port)?.label}) to <b className="text-fg">{byId.get(edge.to)?.label}</b>.</p>
              <Button size="sm" variant="outline" tone="danger" icon="trash" onClick={removeSelected}>Remove connection</Button>
            </div>
          ) : (
            <FlowPanel flow={flow} onChange={(patch, key) => commit({ ...flow, ...patch }, key)} />
          )}
          {panel === 'edit' && (
            <section aria-label="Checks" className="mt-6 border-t border-border pt-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-fg"><Icon name={issues.length ? 'alert-triangle' : 'check-circle'} size={16} className={issues.length ? 'text-warning' : 'text-success'} />{issues.length ? `${issues.length} to fix` : 'Ready to use'}</h3>
              <ul className="mt-2 grid gap-1">{issues.map((i, k) => <li key={k} className="text-sm">{i.node ? <button type="button" onClick={() => show(i.node!)} className="text-start text-link hover:underline">{i.message}</button> : <span className="text-fg-muted">{i.message}</span>}</li>)}</ul>
            </section>
          )}
        </aside>
      </div>
      <p role="status" className="min-h-9 border-t border-border px-4 py-2 text-sm text-fg-muted">{message || 'Drag a dot to a step to connect them. Hold Ctrl and scroll to zoom.'}</p>
    </div>
  );
}

function NodePanel({ flow, node, onChange, onConnect, onRemove }: { flow: Flow; node: FlowNode; onChange: (patch: Partial<FlowNode>, key?: string) => void; onConnect: (port: string, to: string | null) => void; onRemove: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const branches = node.branches ?? [];
  const setBranch = (id: string, patch: Partial<(typeof branches)[number]>, key?: string) => onChange({ branches: branches.map((b) => (b.id === id ? { ...b, ...patch } : b)) }, key);
  const targets = flow.nodes.filter((n) => n.id !== node.id && acceptsInput(n));
  const goesTo = (port: string, label: string) => (
    <Field label={label}>
      <Select size="sm" value={flow.edges.find((e) => e.from === node.id && e.port === port)?.to ?? ''} onChange={(e) => onConnect(port, e.target.value || null)}>
        <option value="">Nowhere yet</option>
        {targets.map((t) => <option key={t.id} value={t.id}>{t.label || typeInfo(t.type).label}</option>)}
      </Select>
    </Field>
  );
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2">
        <span className={cn('grid size-8 place-items-center rounded-control', softStatic[KIND[node.type]])}><Icon name={typeInfo(node.type).icon} size={17} /></span>
        <h3 className="font-semibold text-fg">{typeInfo(node.type).label}</h3>
        <Button size="sm" variant="ghost" tone="danger" icon="trash" iconOnly aria-label="Remove this step" className="ms-auto" onClick={onRemove} />
      </div>
      {node.type === 'note' ? (
        <Field label="Text"><Textarea rows={3} maxLength={80} value={node.label} onChange={(e) => onChange({ label: e.target.value }, 'label')} /></Field>
      ) : (
        <Field label="Name"><Input value={node.label} maxLength={80} onChange={(e) => onChange({ label: e.target.value }, 'label')} /></Field>
      )}
      {(node.type === 'task' || node.type === 'io') && <Field label="Details" optional><Input value={node.text ?? ''} onChange={(e) => onChange({ text: e.target.value }, 'text')} /></Field>}
      {node.type === 'approval' && <Field label="Who approves?"><Input value={node.approver ?? ''} placeholder="Team lead" onChange={(e) => onChange({ approver: e.target.value }, 'approver')} /></Field>}
      {node.type === 'delay' && node.wait && (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Wait"><Input type="number" min={1} value={node.wait.amount} onChange={(e) => onChange({ wait: { ...node.wait!, amount: Number(e.target.value) } }, 'wait')} /></Field>
          <Field label="Unit"><Select value={node.wait.unit} onChange={(e) => onChange({ wait: { ...node.wait!, unit: e.target.value as 'days' } })}>{['minutes', 'hours', 'days'].map((u) => <option key={u}>{u}</option>)}</Select></Field>
        </div>
      )}
      {node.type === 'decision' ? (
        <div className="grid gap-3">
          <p className="text-sm text-fg-muted">Paths are tested from top to bottom. The first match wins.</p>
          {branches.map((b, i) => (
            <fieldset key={b.id} className="grid gap-3 rounded-card border border-border p-3">
              <legend className="px-1 text-xs font-medium text-fg-muted">Path {i + 1}</legend>
              <div className="flex gap-2">
                <Input size="sm" aria-label={`Name of path ${i + 1}`} value={b.label} maxLength={40} onChange={(e) => setBranch(b.id, { label: e.target.value }, `branch-${b.id}`)} />
                <Button size="sm" variant="ghost" tone="secondary" icon="arrow-up" iconOnly aria-label={`Test path ${b.label} earlier`} disabled={!i} onClick={() => { const next = [...branches]; [next[i - 1], next[i]] = [next[i]!, next[i - 1]!]; onChange({ branches: next }); }} />
                <Button size="sm" variant="ghost" tone="danger" icon="trash" iconOnly aria-label={`Remove path ${b.label}`} disabled={branches.length < 3} onClick={() => onChange({ branches: branches.filter((x) => x.id !== b.id) })} />
              </div>
              <Switch size="sm" label="Everything else" checked={!!b.fallback} onChange={(on) => onChange({ branches: branches.map((x) => ({ ...x, fallback: on ? x.id === b.id : x.id === b.id ? false : x.fallback })) })} />
              {!b.fallback && (flow.fields.length ? <><Button size="sm" variant="outline" iconEnd={open === b.id ? 'chevron-up' : 'chevron-down'} aria-expanded={open === b.id} onClick={() => setOpen(open === b.id ? null : b.id)}>Rules</Button>{open === b.id && <FilterBuilder fields={flow.fields} value={b.when} onChange={(when) => setBranch(b.id, { when }, `when-${b.id}`)} />}</> : <p className="text-sm text-fg-muted">Add a field to the flow first. Press an empty spot of the drawing to see its settings.</p>)}
              {goesTo(b.id, 'Leads to')}
            </fieldset>
          ))}
          <Button size="sm" variant="outline" icon="plus" onClick={() => onChange({ branches: [...branches.filter((b) => !b.fallback), newBranch(`Path ${branches.length + 1}`), ...branches.filter((b) => b.fallback)] })}>Add a path</Button>
        </div>
      ) : (
        portsOf(node).map((p) => <div key={p.id}>{goesTo(p.id, p.id === 'out' ? 'Leads to' : `When ${p.label.toLowerCase()}, leads to`)}</div>)
      )}
    </div>
  );
}

function FlowPanel({ flow, onChange }: { flow: Flow; onChange: (patch: Partial<Flow>, key?: string) => void }) {
  const set = (i: number, patch: Partial<FilterField>, key?: string) => onChange({ fields: flow.fields.map((f, k) => (k === i ? { ...f, ...patch } : f)) }, key);
  return (
    <div className="grid gap-4">
      <Field label="Name of the flow"><Input value={flow.name} maxLength={80} onChange={(e) => onChange({ name: e.target.value }, 'flow-name')} /></Field>
      <div className="grid gap-2">
        <h3 className="text-sm font-semibold text-fg">Fields for decisions</h3>
        {flow.fields.map((f, i) => (
          <div key={f.key} className="grid gap-2 rounded-control border border-border p-2">
            <div className="flex gap-2">
              <Input size="sm" aria-label={`Name of field ${i + 1}`} value={f.label} onChange={(e) => set(i, { label: e.target.value }, `field-${f.key}`)} />
              <Select size="sm" aria-label={`Type of ${f.label}`} value={f.type} onChange={(e) => set(i, { type: e.target.value as FilterFieldType, options: e.target.value === 'select' ? (f.options ?? ['Option 1']) : undefined })}>
                {([['text', 'Text'], ['number', 'Number'], ['date', 'Date'], ['select', 'Choice'], ['boolean', 'Yes or no']] as const).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
              <Button size="sm" variant="ghost" tone="danger" icon="trash" iconOnly aria-label={`Remove field ${f.label}`} onClick={() => onChange({ fields: flow.fields.filter((_, k) => k !== i) })} />
            </div>
            {f.type === 'select' && <Input size="sm" aria-label={`Choices of ${f.label}, separated by commas`} defaultValue={f.options?.join(', ')} onBlur={(e) => set(i, { options: e.target.value.split(',').map((o) => o.trim()).filter(Boolean) })} />}
          </div>
        ))}
        <Button size="sm" variant="outline" icon="plus" onClick={() => onChange({ fields: [...flow.fields, { key: `field_${Date.now().toString(36)}`, label: `Field ${flow.fields.length + 1}`, type: 'text' }] })}>Add a field</Button>
      </div>
      <p className="text-sm text-fg-muted">Press a step to change it.</p>
    </div>
  );
}

function TestPanel({ flow, issues, onPath, onShow }: { flow: Flow; issues: number; onPath: (p: { nodes: string[]; ports: string[] }) => void; onShow: (id: string) => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [approve, setApprove] = useState(true);
  const [run, setRun] = useState<ReturnType<typeof runFlow> | null>(null);
  useEffect(() => setRun(null), [flow]);
  const start = () => {
    const typed = Object.fromEntries(flow.fields.map((f) => [f.key, f.type === 'boolean' ? values[f.key] === 'yes' : (values[f.key] ?? '')]));
    const r = runFlow(flow, typed, () => approve);
    setRun(r);
    onPath({ nodes: r.steps.map((s) => s.node), ports: r.steps.map((s) => `${s.node}:${s.port}`) });
  };
  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); start(); }}>
      <p className="text-sm text-fg-muted">Enter sample values to see which way the flow goes. Nothing is sent or saved.</p>
      {flow.fields.map((f) => {
        const set = (v: string) => setValues((x) => ({ ...x, [f.key]: v }));
        const options = f.type === 'boolean' ? ['no', 'yes'] : f.options;
        return <Field key={f.key} label={f.label}>{f.type === 'select' || f.type === 'boolean' ? <Select size="sm" value={values[f.key] ?? (f.type === 'boolean' ? 'no' : '')} onChange={(e) => set(e.target.value)}>{f.type === 'select' && <option value="">None</option>}{options?.map((o) => <option key={o}>{o}</option>)}</Select> : <Input size="sm" type={f.type} value={values[f.key] ?? ''} onChange={(e) => set(e.target.value)} />}</Field>;
      })}
      {flow.nodes.some((n) => n.type === 'approval') && <Switch size="sm" label="Approvals are accepted" checked={approve} onChange={setApprove} />}
      <Button type="submit" size="sm" icon="play">Run with these values</Button>
      {issues > 0 && <p className="text-sm text-warning-soft-fg">The flow still has {issues} {issues === 1 ? 'thing' : 'things'} to fix, so it may stop early.</p>}
      {run && (
        <div role="status">
          <p className={cn('text-sm font-semibold', run.finished ? 'text-success-soft-fg' : 'text-danger-soft-fg')}>{run.finished ? 'Reached the end' : 'Stopped before the end'}</p>
          <ol className="mt-2 grid gap-1">
            {run.steps.map((s, i) => <li key={i}><button type="button" onClick={() => onShow(s.node)} className="w-full rounded-control px-2 py-1.5 text-start text-sm hover:bg-surface-muted"><b className="block font-medium text-fg">{i + 1}. {flow.nodes.find((n) => n.id === s.node)?.label}</b><span className="text-xs text-fg-muted">{s.note}</span></button></li>)}
          </ol>
        </div>
      )}
    </form>
  );
}
