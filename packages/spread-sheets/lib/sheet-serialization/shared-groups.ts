import { object, type JsonRecord } from '../serialization.ts';

export type SharedGroups = Map<
  string,
  { text: string; baseRow: number; baseColumn: number }
>;

export function sharedGroupsFromJSON(json: JsonRecord): SharedGroups {
  const sharedRecord = object(json.sharedFormulas);
  const sharedGroups = new Map<
    string,
    { text: string; baseRow: number; baseColumn: number }
  >();
  for (const [si, raw] of Object.entries(sharedRecord)) {
    if (si === 'nextIndex') continue;
    const g = object(raw);
    if (typeof g.formula === 'string')
      sharedGroups.set(si, {
        text: g.formula,
        baseRow: Number(g.baseRow ?? 0),
        baseColumn: Number(g.baseColumn ?? 0),
      });
  }
  return sharedGroups;
}
