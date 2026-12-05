import type { Task } from './task.ts';

/** True when `candidate` is `task` or one of its outline ancestors. */
export function isAncestor(candidate: Task, task: Task): boolean {
  for (let node: Task | undefined = task; node; node = node.parent)
    if (node === candidate) return true;
  return false;
}
