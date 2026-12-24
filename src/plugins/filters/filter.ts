/** Filter rules joined with "and" or "or", in groups inside groups. A group can be turned around with "not". */

export type FilterFieldType = 'text' | 'number' | 'date' | 'select' | 'boolean';
export interface FilterField {
  key: string;
  label: string;
  type: FilterFieldType;
  options?: string[];
}
export type FilterOp = 'contains' | 'notContains' | 'is' | 'isNot' | 'startsWith' | 'empty' | 'notEmpty' | 'gt' | 'lt' | 'between';
export interface FilterRule {
  id: string;
  field: string;
  op: FilterOp;
  value: string;
  /** Upper end of "between". */
  to?: string;
}
export interface FilterGroup {
  id: string;
  join: 'and' | 'or';
  /** Turns the group around: true when its rules do not match. */
  not?: boolean;
  items: (FilterRule | FilterGroup)[];
}

export const OPERATORS: Record<FilterFieldType, [FilterOp, string][]> = {
  text: [['contains', 'contains'], ['notContains', 'does not contain'], ['is', 'is'], ['isNot', 'is not'], ['startsWith', 'starts with'], ['empty', 'is empty'], ['notEmpty', 'is not empty']],
  number: [['is', 'equals'], ['isNot', 'does not equal'], ['gt', 'is more than'], ['lt', 'is less than'], ['between', 'is between'], ['empty', 'is empty']],
  date: [['is', 'is on'], ['gt', 'is after'], ['lt', 'is before'], ['between', 'is between'], ['empty', 'is empty']],
  select: [['is', 'is'], ['isNot', 'is not'], ['empty', 'is empty']],
  boolean: [['is', 'is']],
};

export const isGroup = (v: FilterRule | FilterGroup): v is FilterGroup => 'items' in v;
const needsValue = (op: FilterOp) => op !== 'empty' && op !== 'notEmpty';
/** A rule still being typed has no effect. */
export const isComplete = (r: FilterRule) => !needsValue(r.op) || (r.value !== '' && (r.op !== 'between' || !!r.to));
export const countRules = (g: FilterGroup): number => g.items.reduce((n, i) => n + (isGroup(i) ? countRules(i) : Number(isComplete(i))), 0);

const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function matchRule(rule: FilterRule, raw: unknown, type: FilterFieldType): boolean {
  const empty = raw === null || raw === undefined || raw === '';
  if (rule.op === 'empty') return empty;
  if (rule.op === 'notEmpty') return !empty;
  if (empty) return rule.op === 'isNot' || rule.op === 'notContains';
  if (type === 'number' || type === 'date') {
    // ISO days compare correctly as text.
    const value = type === 'number' ? Number(raw) : raw instanceof Date ? isoDay(raw) : String(raw).slice(0, 10);
    const read = (v: string) => (type === 'number' ? Number(v) : v);
    const a = read(rule.value);
    switch (rule.op) {
      case 'is': return value === a;
      case 'isNot': return value !== a;
      case 'gt': return value > a;
      case 'lt': return value < a;
      case 'between': {
        const b = read(rule.to ?? '');
        return a <= b ? value >= a && value <= b : value >= b && value <= a;
      }
      default: return true;
    }
  }
  const value = (type === 'boolean' ? (raw ? 'yes' : 'no') : String(raw)).toLocaleLowerCase();
  const a = rule.value.toLocaleLowerCase();
  switch (rule.op) {
    case 'contains': return value.includes(a);
    case 'notContains': return !value.includes(a);
    case 'is': return value === a;
    case 'isNot': return value !== a;
    case 'startsWith': return value.startsWith(a);
    default: return true;
  }
}

/** True when the row passes. Unfinished rules and empty groups are ignored. */
export function matchesFilter<T>(group: FilterGroup, row: T, fields: FilterField[]): boolean {
  const results: boolean[] = [];
  for (const item of group.items) {
    if (isGroup(item)) {
      if (countRules(item)) results.push(matchesFilter(item, row, fields));
    } else if (isComplete(item)) {
      const field = fields.find((f) => f.key === item.field);
      if (field) results.push(matchRule(item, (row as Record<string, unknown>)[field.key], field.type));
    }
  }
  if (!results.length) return true;
  return (group.join === 'and' ? results.every(Boolean) : results.some(Boolean)) !== !!group.not;
}

/** The filter as a sentence: `City is Pune and (Amount is more than 500 or ...)`. */
export function describeFilter(group: FilterGroup, fields: FilterField[]): string {
  const parts = group.items.flatMap((item) => {
    if (isGroup(item)) return countRules(item) ? [countRules(item) > 1 && !item.not ? `(${describeFilter(item, fields)})` : describeFilter(item, fields)] : [];
    const field = fields.find((f) => f.key === item.field);
    if (!field || !isComplete(item)) return [];
    const op = OPERATORS[field.type].find(([id]) => id === item.op)?.[1] ?? item.op;
    return [`${field.label} ${op}${needsValue(item.op) ? ` ${item.value}` : ''}${item.op === 'between' ? ` and ${item.to}` : ''}`];
  });
  const text = parts.join(` ${group.join} `);
  return group.not && text ? `not (${text})` : text;
}

/** Checks a saved or imported filter; drops anything that does not fit the fields. */
export function normalizeFilter(input: unknown, fields: FilterField[], depth = 0): FilterGroup {
  const v = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const items = (Array.isArray(v.items) ? v.items : []).flatMap((raw): (FilterRule | FilterGroup)[] => {
    if (!raw || typeof raw !== 'object') return [];
    if ('items' in raw) return depth < 4 ? [normalizeFilter(raw, fields, depth + 1)] : [];
    const r = raw as Record<string, unknown>;
    const field = fields.find((f) => f.key === r.field);
    const op = field && OPERATORS[field.type].find(([id]) => id === r.op)?.[0];
    return op ? [{ id: filterId(), field: field.key, op, value: String(r.value ?? ''), ...(op === 'between' && { to: String(r.to ?? '') }) }] : [];
  });
  return { id: filterId(), join: v.join === 'or' ? 'or' : 'and', ...(v.not === true && { not: true }), items };
}

let next = 0;
export const filterId = () => `f${(next++).toString(36)}`;
export const emptyFilter = (): FilterGroup => ({ id: filterId(), join: 'and', items: [] });
export function newRule(field: FilterField): FilterRule {
  return { id: filterId(), field: field.key, op: OPERATORS[field.type][0]![0], value: field.type === 'boolean' ? 'yes' : '' };
}
