import type { CommandOptions } from './commands.ts';

interface OutlineHost {
  items?: (
    { level: number; collapsed?: boolean; viewCollapsed?: boolean } | undefined
  )[];
  invalidateTree?: () => void;
  sheet?: { invalidateLayout?: () => void };
}

export function outlineLevels(
  outlines: object,
  index: number,
  count: number,
): [number, number | undefined][] {
  // The outline object hides its internal item array and invalidation hooks.
  const outlineHost = outlines as OutlineHost;
  const items = outlineHost.items || [];
  const out: [number, number | undefined][] = [];
  for (let i = index; i < index + count; i++) out.push([i, items[i]?.level]);
  return out;
}

export function outlineRestoreLevels(
  outlines: object,
  options: CommandOptions,
): boolean {
  // Replay reads the saved command-specific state from the open options record.
  const saved = options._levels as [number, number | undefined][] | undefined;
  if (!saved) return false;
  // The outline object hides its internal item array and invalidation hooks.
  const outlineHost = outlines as OutlineHost;
  const items = outlineHost.items || [];
  for (const [index, level] of saved) {
    // TASK 139 (battery `g2.outlineRow_cmd`, official `u1.vb`: items 2..4 come back as
    // `{collapsed:false, level:-1, viewCollapsed:false}` tombstones + `itemsData` info
    // `level:-1`): the trial's undo does NOT delete the entries — it drops them to level -1.
    if (level === undefined)
      items[index] = { level: -1, collapsed: false, viewCollapsed: false };
    else if (items[index]) items[index].level = level;
  }
  outlineHost.invalidateTree?.();
  outlineHost.sheet?.invalidateLayout?.();
  return true;
}

export function outlineRemove(
  outlines: object,
  index: number,
  count: number,
  isUndo: boolean | undefined,
  options: CommandOptions,
): boolean {
  // The outline object hides its internal item array and invalidation hooks.
  const outlineHost = outlines as OutlineHost;
  const items = outlineHost.items || [];
  const affected: [number, { level: number; collapsed?: boolean }][] = [];
  for (let i = index; i < index + count; i++) {
    const item = items[i];
    if (item !== undefined) affected.push([i, item]);
  }
  if (!affected.length) return false; // trial: false when there is no group at the index
  if (isUndo) {
    // Replay reads the saved command-specific state from the open options record.
    const saved = options._removedLevels as
      [number, { level: number; collapsed?: boolean }][] | undefined;
    if (!saved) return false;
    for (const [i, item] of saved) items[i] = item;
  } else {
    options._removedLevels = affected.map(([i, item]) => [i, item]);
    for (const [i] of affected) items[i] = undefined;
  }
  outlineHost.invalidateTree?.();
  outlineHost.sheet?.invalidateLayout?.();
  return true;
}

export function outlineExpand(
  outlines: object,
  index: number | undefined,
  level: number | undefined,
  isUndo: boolean | undefined,
  options: CommandOptions,
): boolean {
  // The outline object hides its internal item array and invalidation hooks.
  const outlineHost = outlines as OutlineHost;
  const items = outlineHost.items || [];
  const targets: number[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item || !item.collapsed) continue;
    if (index !== undefined && !(i <= index && index < i + 1)) continue;
    if (level !== undefined && item.level !== level) continue;
    targets.push(i);
  }
  if (!targets.length) return false; // trial: false when nothing is collapsed at the index
  // Replay reads the saved command-specific state from the open options record.
  if (isUndo)
    for (const i of (options._expanded as number[]) || []) {
      if (items[i]) items[i].collapsed = true;
    }
  else {
    options._expanded = targets;
    for (const i of targets) items[i]!.collapsed = false;
  }
  outlineHost.invalidateTree?.();
  outlineHost.sheet?.invalidateLayout?.();
  return true;
}
