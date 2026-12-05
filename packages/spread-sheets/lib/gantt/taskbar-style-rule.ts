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
 * Regola base per le barre delle attività con nome, predicato di corrispondenza e limiti delle date visualizzate. Il predicato base non trova mai corrispondenze.
 * @remarks Le regole sono dati del modello e del JSON; il renderer del grafico attualmente usa stili fissi invece di valutarle.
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
  match(_task: Task | TaskbarRuleTask): boolean {
    return false;
  }
  getFromDate(task: Task | TaskbarRuleTask): Date | undefined {
    return task.startDisplayed ?? task.start ?? undefined;
  }
  getToDate(task: Task | TaskbarRuleTask): Date | undefined {
    return task.finishDisplayed ?? task.finish ?? undefined;
  }
  /** Sostituisce solo lo stile; non ripristina name, typeName o il comportamento personalizzato. */
  fromJSON(styleSetting: unknown): void {
    // The JSON setter accepts partial style settings without normalizing or validating the stored style.
    const value = styleSetting as
      { style?: Record<string, unknown> } | null | undefined;
    this.style = value?.style;
  }
  toJSON(): {
    name: string;
    style?: Record<string, unknown>;
    typeName?: string;
  } {
    return {
      name: this.name,
      ...(this.style === undefined ? {} : { style: this.style }),
      ...(this.typeName === undefined ? {} : { typeName: this.typeName }),
    };
  }
}
instanceProperties(TaskbarStyleRule, 'name', 'style', 'typeName');
