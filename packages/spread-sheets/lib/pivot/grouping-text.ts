import type { TextGroupSpec, DerivedColumn } from './grouping-model.ts';
/**
 * Text grouping: each base item maps onto its group; items that belong to no
 * group form an implicit group named after themselves (like the trial).
 */
export function buildTextGroups(
  values: unknown[],
  spec: TextGroupSpec,
  baseItems: string[],
): DerivedColumn {
  const groupNames: string[] = [];
  const membership = new Map<string, string>();
  for (const [group, items] of Object.entries(spec.groupItems ?? {})) {
    let created = false;
    for (const item of items) {
      membership.set(String(item), group);
      created = true;
    }
    if (created) groupNames.push(group);
  }
  for (const item of baseItems)
    if (!membership.has(item) && !groupNames.includes(item))
      groupNames.push(item);
  const discrete = baseItems.map((item) =>
    groupNames.indexOf(membership.get(item) ?? item),
  );
  const items = groupNames.slice();
  const column = values.map((value) => {
    if (value == null || value === '') return null;
    const key = value instanceof Date ? String(value.getTime()) : String(value);
    const group =
      membership.get(key) ?? (groupNames.includes(key) ? key : null);
    return group;
  });
  const fieldGroup: Record<string, unknown> = {
    base: 0,
    groupItems: items.map((label) => ({ type: 's', value: label })),
    discreteGroup: discrete,
  };
  return { column, items, fieldGroup };
}
