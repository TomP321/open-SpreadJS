import type { Duration } from './mapping.ts';
import { instanceProperties } from '../not-implemented.ts';

export type TaskDependencyType = 'FS' | 'SS' | 'FF' | 'SF';

/**
 * Relazione direzionale tra due attività.
 *
 * `lag` conserva il valore assegnato, senza usarlo nella pianificazione: qualsiasi valore (una
 * `Duration` derivata dal parsing, una costruita a mano, millisecondi) resta sull'oggetto e viene letto
 * invariato, ma il pianificatore lo ignora per ogni tipo di dipendenza, unità e segno —
 * comportamento verificato in black-box in `.probe/gantt-lag-matrix-1.json`, insieme ai suffissi di
 * ritardo nelle stringhe dei predecessori, anch'essi analizzati e scartati.
 */
export class TaskDependency<T = unknown> {
  // TASK 102: declared data properties; the prototype carries the standard lazy accessors
  // and the constructor stores the values it is given (shadowing them on the instance).
  declare from: T;
  declare to: T;
  declare type: TaskDependencyType;
  /** @remarks Conservato nella dipendenza, ma non incluso nei calcoli di pianificazione. */
  lag?: Duration | null;
  constructor(from?: T, to?: T, type: TaskDependencyType = 'FS') {
    if (from !== undefined) this.from = from;
    if (to !== undefined) this.to = to;
    this.type = type;
  }
}
instanceProperties(TaskDependency, 'from', 'to', 'type');
