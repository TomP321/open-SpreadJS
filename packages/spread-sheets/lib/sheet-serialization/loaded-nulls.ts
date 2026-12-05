import type { Worksheet } from '../worksheet.ts';

/**
 * TASK 144 (battery `insertSheetColumns` + official-*.json fixtures): the trial's `rows`,
 * `columns`, `rowDataArray` and `columnDataArray` JSON arrays carry `null` MEMBERS for the
 * indices its store holds empty at load time — and re-serialises exactly those as `null`,
 * while a slot the RUNTIME left unfilled (an inserted row/column) stays a HOLE (the trial's
 * `toJSON()` answers `undefined` there). Plain Maps/AxisLayouts cannot keep that difference,
 * so the loader records the loaded null indices per container object and the array builders
 * re-emit them (a real record that lands later simply wins, like the trial's array member).
 */
const loadedNullSlots = new WeakMap<object, Map<object, Set<number>>>();
export function markLoadedNull(
  sheet: Worksheet,
  container: object,
  index: number,
): void {
  let byContainer = loadedNullSlots.get(sheet);
  if (!byContainer) loadedNullSlots.set(sheet, (byContainer = new Map()));
  let set = byContainer.get(container);
  if (!set) byContainer.set(container, (set = new Set()));
  set.add(index);
}
export function fillLoadedNulls(
  sheet: Worksheet,
  container: object,
  array: unknown[],
): void {
  const set = loadedNullSlots.get(sheet)?.get(container);
  if (!set) return;
  for (const i of set)
    if (i < array.length && !Object.hasOwn(array, i)) array[i] = null;
}
