import { projectState } from './project-state.ts';
import type { Project } from './project.ts';
import { Task } from './task.ts';
import { isAncestor } from './project-ancestry.ts';

export function runTaskNumbers(values: unknown): number[] {
    const list: unknown[] = Array.isArray(values) ? values : [values];
    return list.map(value => {
      const number = typeof value === 'number' ? value : Number(value);
      if (!Number.isInteger(number) || number < 1) throw new Error('invalidId');
      return number;
    });
  }

export function runRemoveTasks(this: Project, taskNumbers: number | number[]): void {
    const state = projectState(this);
    const numbers = state.taskNumbers(taskNumbers);
    for (const number of numbers) {
      if (number >= state._tasks.length || !this.getTask(number)) throw new Error('invalidId');
    }
    const selected = new Set(numbers.map(number => this.getTask(number)));
    for (const task of state._tasks.slice(1)) {
      for (let parent = task.parent; parent; parent = parent.parent) if (selected.has(parent)) selected.add(task);
    }
    state.linkList = state.linkList.filter(link => !selected.has(link.from) && !selected.has(link.to));
    for (let i = state._tasks.length - 1; i > 0; i--) {
      const task = state._tasks[i]!;
      if (selected.has(task)) { task._clearPins(); state._tasks.splice(i, 1); }
    }
    state.rebuild(true);
  }

export function runIndentTasks(this: Project, taskNumbers: number | number[]): void {
    const state = projectState(this);
    const numbers = state.taskNumbers(taskNumbers);
    for (const number of numbers) {
      if (number >= state._tasks.length) throw new Error('invalidId');
    }
    for (const number of numbers) {
      const task = this.getTask(number), previous = this.getTask(number - 1);
      if (previous !== this.root && task.level <= previous.level) task.level++;
    }
    state.rebuild(false);
  }

export function runOutdentTasks(this: Project, taskNumbers: number | number[]): void {
    const state = projectState(this);
    const numbers = state.taskNumbers(taskNumbers);
    for (const number of numbers) {
      if (number >= state._tasks.length) throw new Error('invalidId');
      const task = this.getTask(number);
      if (task.level > 1) task.level--;
    }
    state.rebuild(true);
  }

export function runRebuild(this: Project, force: boolean): void {
    const state = projectState(this);
    const stack: Task[] = [this.root];
    for (const task of state._tasks) task._childList().length = 0;
    state._tasks.forEach((task, index) => {
      task.taskNumber = index;
      if (!state.sortedValue) task.rowIndex = index;
      if (!index) return;
      task.level = Math.max(1, Math.min(task.level, stack.length));
      stack.length = task.level;
      task.parent = stack[task.level - 1];
      task.parent!._childList().push(task);
      stack.push(task);
    });
    if (!state.sortedValue) state.rowOrder = state._tasks.slice();
    // The trial removes links that the outline change turned into ancestor relations
    // (verified: an indenting predecessor string disappears from `predecessors`).
    state.linkList = state.linkList.filter(link => !isAncestor(link.from, link.to) && !isAncestor(link.to, link.from));
    state.reindexLinks();
    this.schedule(force);
  }
