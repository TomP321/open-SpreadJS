import { OutlineInfo } from './outline-info.ts';
import type { Outline } from './outlines.ts';
import { type OutlineState } from './outlines-state.ts';

export function outlineTree(receiver: Outline): OutlineInfo {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
  if (state.rootInfo) return state.rootInfo;
  let size: number;
  if (state.sheet)
    size =
      state.axis === 'row'
        ? state.sheet.getRowCount()
        : state.sheet.getColumnCount();
  else size = state._count;
  const root = new OutlineInfo(receiver, 0, Math.max(0, size) - 1, -1);
  const attach = (node: OutlineInfo): void => {
    const childLevel = node.level + 1;
    for (let index = node.start; index <= node.end; index++) {
      if (state.getLevel(index) !== childLevel) continue;
      let end = index;
      while (end + 1 <= node.end && state.getLevel(end + 1) >= childLevel)
        end++;
      const child = new OutlineInfo(receiver, index, end, childLevel);
      child.parent = node;
      node.children.push(child);
      attach(child);
      index = end;
    }
  };
  attach(root);
  state.rootInfo = root;
  return root;
}

export function outlineFind(
  receiver: Outline,
  index: number,
  level: number,
): OutlineInfo | null {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
  const root = state.tree();
  if (level < 0)
    return root.level === level && index >= root.start && index <= root.end
      ? root
      : null;
  let node = root;
  for (let depth = 0; depth <= level; depth++) {
    const next = node.children.find(
      (child) => index >= child.start && index <= child.end,
    );
    if (!next) return null;
    node = next;
  }
  return node;
}
