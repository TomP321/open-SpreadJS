import { type GroupRun } from './outline-types.ts';
import type { Outline } from './outlines.ts';
import { type OutlineState } from './outlines-state.ts';

export function outlineGroups(
  receiver: Outline,
): { start: number; end: number; level: number; summary: number }[] {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
  const max = state.getMaxLevel();
  const all: { start: number; end: number; level: number; summary: number }[] =
    [];
  for (let level = 0; level <= max; level++) {
    let index = 0;
    while (index < state.items.length) {
      const item = state.items[index];
      if (!item || item.level !== level) {
        index++;
        continue;
      }
      let end = index;
      while (
        end + 1 < state.items.length &&
        (state.items[end + 1]?.level ?? -1) >= level
      )
        end++;
      all.push({ start: index, end, level, summary: end + 1 });
      index = end + 1;
    }
  }
  const bySummary = new Map<
    number,
    { start: number; end: number; level: number; summary: number }
  >();
  for (const group of all.sort(
    (a, b) => a.summary - b.summary || a.level - b.level,
  )) {
    if (!bySummary.has(group.summary)) bySummary.set(group.summary, group);
  }
  return [...bySummary.values()].sort((a, b) => a.summary - b.summary);
}

export function outlineRuns(receiver: Outline): GroupRun[] {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
  const runs: GroupRun[] = [];
  for (let index = 0; index < state.items.length; index++) {
    const item = state.items[index];
    if (!item || item.level < 0) continue;
    const last = runs[runs.length - 1];
    if (
      last &&
      last.index + last.count === index &&
      last.info.level === item.level
    )
      last.count++;
    else
      runs.push({
        index,
        count: 1,
        info: { level: item.level, collapsed: item.collapsed },
      });
  }
  return runs;
}

export function outlineSerialGroups(receiver: Outline): GroupRun[] {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
  const runs: GroupRun[] = [];
  for (let index = 0; index < state.items.length; index++) {
    const item = state.items[index];
    if (!item) continue;
    const last = runs[runs.length - 1];
    if (
      last &&
      last.index + last.count === index &&
      last.info.level === item.level &&
      last.info.collapsed === item.collapsed
    )
      last.count++;
    else
      runs.push({
        index,
        count: 1,
        info: { level: item.level, collapsed: item.collapsed },
      });
  }
  return runs;
}
