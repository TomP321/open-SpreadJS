import { projectState } from './project-state.ts';
import type { Project } from './project.ts';
import { TaskDependency } from './dependency.ts';
import { Task } from './task.ts';
import { isAncestor } from './project-ancestry.ts';

export function runValidateLink(this: Project, link: TaskDependency<Task>, batch: readonly TaskDependency<Task>[], excluding?: ReadonlySet<TaskDependency<Task>>): void {
    const state = projectState(this);
    const { from, to } = link;
    if (!state.owns(from) || !state.owns(to)) throw new Error('invalidDependency');
    if (from === to) throw new Error('invalidDependency');
    if (isAncestor(from, to) || isAncestor(to, from)) throw new Error('invalidDependency');
    // Adding from→to closes a cycle exactly when `from` is reachable from `to`.
    const seen = new Set<Task>();
    const stack = [to];
    while (stack.length) {
      const node = stack.pop()!;
      if (node === from) throw new Error('invalidDependency');
      if (seen.has(node)) continue;
      seen.add(node);
      for (const edge of state.linkIndex.get(node) ?? []) {
        if (!excluding?.has(edge) && !seen.has(edge.to)) stack.push(edge.to);
      }
      for (const edge of batch) if (edge.from === node && !seen.has(edge.to)) stack.push(edge.to);
    }
  }

export function runFindLink(this: Project, from: Task, to: Task): TaskDependency<Task> | undefined {
    const state = projectState(this);
    return (state.linkIndex.get(from) ?? []).find(edge => edge.to === to);
  }

export function runAddLink(this: Project, link: TaskDependency<Task>): void {
    const state = projectState(this);
    state.linkList.push(link);
    const list = state.linkIndex.get(link.from);
    if (list) list.push(link); else state.linkIndex.set(link.from, [link]);
  }

export function runDropLink(this: Project, link: TaskDependency<Task>): void {
    const state = projectState(this);
    const index = state.linkList.indexOf(link);
    if (index >= 0) state.linkList.splice(index, 1);
    const list = state.linkIndex.get(link.from);
    if (list) {
      const at = list.indexOf(link);
      if (at >= 0) list.splice(at, 1);
    }
  }

export function runReindexLinks(this: Project): void {
    const state = projectState(this);
    state.linkIndex = new Map();
    for (const link of state.linkList) {
      const list = state.linkIndex.get(link.from);
      if (list) list.push(link); else state.linkIndex.set(link.from, [link]);
    }
  }
