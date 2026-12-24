export interface OrgNode {
  id: string;
  name: string;
  title: string;
  department?: string;
  children?: OrgNode[];
}

export const flattenOrg = (n: OrgNode): OrgNode[] => [n, ...(n.children ?? []).flatMap(flattenOrg)];
export const findPerson = (root: OrgNode, id: string): OrgNode | undefined => flattenOrg(root).find((n) => n.id === id);
/** Everyone below a person, not only direct reports. */
export const teamSize = (n: OrgNode): number => flattenOrg(n).length - 1;
/** Ids from the top down to the person. */
export function pathTo(root: OrgNode, id: string): string[] {
  if (root.id === id) return [id];
  for (const c of root.children ?? []) {
    const below = pathTo(c, id);
    if (below.length) return [root.id, ...below];
  }
  return [];
}

const without = (n: OrgNode, id: string): OrgNode => ({ ...n, children: n.children?.filter((c) => c.id !== id).map((c) => without(c, id)) });
const withChild = (n: OrgNode, parent: string, child: OrgNode): OrgNode =>
  n.id === parent ? { ...n, children: [...(n.children ?? []), child] } : { ...n, children: n.children?.map((c) => withChild(c, parent, child)) };

/** Gives a person and their team a new manager. No change when it would put them under themselves. */
export function changeManager(root: OrgNode, id: string, manager: string): OrgNode {
  const person = findPerson(root, id);
  if (!person || root.id === id || findPerson(person, manager) || !findPerson(root, manager)) return root;
  return withChild(without(root, id), manager, person);
}
/** Adds a person under a manager. */
export const addPerson = (root: OrgNode, manager: string, person: OrgNode) => withChild(root, manager, person);
/** Removes a person; their direct reports move up to the manager. */
export function removePerson(root: OrgNode, id: string): OrgNode {
  return { ...root, children: root.children?.flatMap((c) => (c.id === id ? (c.children ?? []) : [removePerson(c, id)])) };
}
