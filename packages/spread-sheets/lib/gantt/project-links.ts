import { projectState } from './project-state.ts';
import type { Project } from './project.ts';
import { TaskDependency, type TaskDependencyType } from './dependency.ts';
import { Task } from './task.ts';
import { type ITaskDependency } from './project-types.ts';
import { linkEntry } from './project-link-grammar.ts';

export function runAddDependency(
  this: Project,
  dependencies:
    | TaskDependency<Task>
    | ITaskDependency
    | Array<TaskDependency<Task> | ITaskDependency>,
): void {
  const state = projectState(this);
  const pending: TaskDependency<Task>[] = [];
  for (const item of Array.isArray(dependencies)
    ? dependencies
    : [dependencies]) {
    const link =
      item instanceof TaskDependency
        ? item
        : new TaskDependency(
            this.getTask(item.fromTaskNumber),
            this.getTask(item.toTaskNumber),
            item.type,
          );
    state.validateLink(link, pending);
    pending.push(link);
  }
  // Validated before any mutation, so a rejected batch leaves the graph untouched.
  for (const link of pending) {
    // Trial-observed: the graph holds one link per task pair. The same link twice, a link of
    // another type over an existing one, or the same pair twice inside one batch are all
    // `invalidDependency`.
    const existing =
      state.findLink(link.from, link.to) ??
      pending.find(
        (other) =>
          other !== link && other.from === link.from && other.to === link.to,
      );
    if (existing) throw new Error('invalidDependency');
  }
  for (const link of pending) state.addLink(link);
  this.schedule(true);
}

export function runRemoveDependency(
  this: Project,
  dependencies: TaskDependency<Task> | TaskDependency<Task>[],
): void {
  const state = projectState(this);
  const items = Array.isArray(dependencies) ? dependencies : [dependencies];
  // Trial-observed: the objects must belong to this project's tasks (`invalidDependency` for a
  // dependency of another project), while a link that is simply not present is ignored.
  for (const item of items) {
    if (!state.owns(item.from) || !state.owns(item.to))
      throw new Error('invalidDependency');
  }
  for (const item of items) state.dropLink(item);
  this.schedule(true);
}

export function runSetLinks(
  this: Project,
  task: Task,
  text: string,
  predecessor: boolean,
): void {
  const state = projectState(this);
  const entries = text.trim() === '' ? [] : text.split(',');
  const stale = new Set(
    state.linkList.filter(
      (link) => (predecessor ? link.to : link.from) === task,
    ),
  );
  const links: TaskDependency<Task>[] = [];
  /** Trial-observed: the same task number may only be referenced once per string
   * (`'1FS,1FS'` and `'1FS,1SS'` are both `invalidDependency`). */
  const seen = new Set<Task>();
  for (const entry of entries) {
    const match = linkEntry.exec(entry);
    if (!match) throw new Error('invalidDependency');
    const other = this.getTask(Number(match[1]));
    if (!state.owns(other) || seen.has(other))
      throw new Error('invalidDependency');
    seen.add(other);
    // linkEntry's grammar restricts the uppercased group to FS, SS, FF or SF.
    const link = new TaskDependency<Task>(
      predecessor ? other : task,
      predecessor ? task : other,
      (match[2]?.toUpperCase() ?? 'FS') as TaskDependencyType,
    );
    state.validateLink(link, links, stale);
    links.push(link);
  }
  for (const link of stale) state.dropLink(link);
  for (const link of links) state.addLink(link);
  state.deferred = true;
}
