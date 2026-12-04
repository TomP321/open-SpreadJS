import type { Task } from './project.ts';
import { instanceProperties } from '../not-implemented.ts';

/** The subset of `Task` a style rule reads; keeps hand-made rule inputs compiling. */
export interface TaskbarRuleTask {
  start?: Date;
  finish?: Date;
  startDisplayed?: Date;
  finishDisplayed?: Date;
}

/**
 * Base taskbar rule with a name, matching predicate and displayed date bounds. The base predicate never matches.
 * @remarks Rules are model/JSON data; the chart painter currently uses fixed styles rather than evaluating them.
 */
export class TaskbarStyleRule {
  // TASK 102: declared data properties. The prototype carries the standard lazy accessors;
  // instances store the values the constructor or `fromJSON` supplies (shadowing them).
  declare name: string;
  declare style: Record<string, unknown> | undefined;
  declare typeName: string | undefined;
  constructor(name?: string) {
    if (name !== undefined) this.name = name;
  }
  match(_task: Task | TaskbarRuleTask): boolean { return false; }
  getFromDate(task: Task | TaskbarRuleTask): Date | undefined {
    return task.startDisplayed ?? task.start ?? undefined;
  }
  getToDate(task: Task | TaskbarRuleTask): Date | undefined {
    return task.finishDisplayed ?? task.finish ?? undefined;
  }
  /** Replaces only the style; does not restore name, typeName or custom behavior. */
  fromJSON(styleSetting: unknown): void {
    // The JSON setter accepts partial style settings without normalizing or validating the stored style.
    const value = styleSetting as { style?: Record<string, unknown> } | null | undefined;
    this.style = value?.style;
  }
  toJSON(): { name: string; style?: Record<string, unknown>; typeName?: string } {
    return { name: this.name, ...(this.style === undefined ? {} : { style: this.style }),
      ...(this.typeName === undefined ? {} : { typeName: this.typeName }) };
  }
}
instanceProperties(TaskbarStyleRule, 'name', 'style', 'typeName');
