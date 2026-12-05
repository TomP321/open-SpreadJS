import { Calendar, CalendarSettings } from './calendar.ts';
import { GanttMapping, type Duration } from './mapping.ts';
import { addTaskTime, workingSlot } from './work-time.ts';
import { TaskDependency } from './dependency.ts';
import {
  createDefaultTaskStyleRules,
  TaskbarLayout,
  TaskbarStyleRule,
  Timescale,
} from './appearance.ts';
import { instanceProperties } from '../not-implemented.ts';
import type { Collection } from './collection.ts';
import { Task } from './task.ts';
import {
  hasDate,
  type OptionalDate,
  type TaskData,
  type ITaskDependency,
} from './project-types.ts';
import { runAddAt } from './project-insert.ts';
import {
  runAddDependency,
  runRemoveDependency,
  runSetLinks,
} from './project-links.ts';
import {
  runValidateLink,
  runFindLink,
  runAddLink,
  runDropLink,
  runReindexLinks,
} from './project-link-index.ts';
import {
  runTaskNumbers,
  runRemoveTasks,
  runIndentTasks,
  runOutdentTasks,
  runRebuild,
} from './project-outline.ts';
import { runSort } from './project-sort.ts';
import { runSchedule } from './project-schedule.ts';
export { Task } from './task.ts';
export type {
  TaskData,
  TaskScheduleMode,
  ITaskDependency,
} from './project-types.ts';
/**
 * Contiene la gerarchia delle attività e pianifica le dipendenze in base a un calendario lavorativo.
 * @example
 * const plan = new GC.Spread.Sheets.GanttSheet.Project("Release");
 * plan.addTasks([{ name: "Design", duration: { value: 2, unit: "Day" } },
 *   { name: "Build", duration: { value: 3, unit: "Day" } }]);
 * plan.getTask(2).predecessors = "1";
 * plan.resumeSchedule();
 */
export class Project {
  currentDate = new Date(new Date().setHours(8, 0, 0, 0));
  statusDate: Date | null = null;
  layout = new TaskbarLayout();
  /** Raccolta di regole per personalizzare il modello; il renderer del grafico non valuta le regole. */
  taskStyleRules: Collection<TaskbarStyleRule>;
  readonly timescale = new Timescale();
  private calendarValue = Calendar.standard.copyTo('Standard');
  get calendar(): Calendar {
    return this.calendarValue;
  }
  /** Sostituisce il calendario lavorativo e avvia un ciclo di pianificazione. */
  set calendar(value: Calendar) {
    this.calendarValue = value;
    this.schedule(true);
  }
  readonly calendarSettings = new CalendarSettings();
  readonly mapping = new GanttMapping(this.calendarSettings);
  readonly root: Task;
  private _tasks: Task[];
  private sortedValue = false;
  get sorted(): boolean {
    return this.sortedValue;
  }
  /** A cloned array, as declared by the official d.ts. */
  get tasks(): Task[] {
    return this._tasks.slice();
  }
  private linkList: TaskDependency<Task>[] = [];
  /** Successor adjacency index kept in sync with `linkList` for O(1) graph walks. */
  private linkIndex = new Map<Task, TaskDependency<Task>[]>();
  /** Copia superficiale delle dipendenze; gli oggetti delle dipendenze rimangono condivisi. */
  get dependencies(): TaskDependency<Task>[] {
    return this.linkList.slice();
  }
  private startValue = new Date(new Date().setHours(8, 0, 0, 0));
  /** Row order of tasks after `sort`; null entries are blank rows the trial shows in grids. */
  private rowOrder: (Task | null)[] = [];
  private suspended = 0;
  private dirty = false;
  /** Pending predecessor/successor string edit whose schedule the trial defers. */
  private deferred = false;
  constructor(name: string) {
    this.root = new Task(this);
    this.root.name = name;
    this.root.level = 0;
    this._tasks = [this.root];
    this.rowOrder = [this.root];
    this.taskStyleRules = createDefaultTaskStyleRules();
    // Trial-observed (probe 1 `projectInit`): a freshly built project already schedules its empty
    // summary — `root.start`/`root.finish` are the project start, the duration is zero days,
    // `root.isMilestone` is true and `finishDate` reads that same date.
    this.schedule(true);
  }
  get startDate(): Date {
    return this.startValue;
  }
  /** Modifica la data di origine della pianificazione e avvia un ciclo di ricalcolo. */
  set startDate(value: Date) {
    this.startValue = value;
    this.schedule(true);
  }
  get finishDate(): OptionalDate {
    return this.root.finish;
  }
  /** Include l'attività di riepilogo radice all'indice 0. */
  get count(): number {
    return this._tasks.length;
  }
  get tasksSorted(): (Task | null)[] {
    return this.sortedValue ? this.rowOrder.slice() : this._tasks.slice();
  }
  /** Cerca un'attività per numero nella gerarchia (0 è la radice), non per posizione della riga dopo l'ordinamento. */
  getTask(taskNumber: number): Task {
    return this._tasks[taskNumber];
  }
  /** Cerca la riga visualizzata con indice a partire da 0; per righe vuote o mancanti restituisce undefined a runtime. */
  getTaskByRow(rowIndex: number): Task {
    // Public lookup is typed Task even when the runtime returns undefined for a missing row.
    return ((this.sortedValue ? this.rowOrder : this._tasks)[rowIndex] ??
      undefined) as Task;
  }
  parseDuration(value: unknown): Duration | null {
    return this.mapping.parseDuration(value);
  }
  formatDuration(value: unknown): string {
    return this.mapping.formatDuration(value);
  }
  /** First working instant at or after the given date (trial snap behavior). */
  workingSlot(date: Date): Date {
    return workingSlot(this.calendarValue, date);
  }
  /** A date at the given default time on the same local day as `date`. */
  dayTime(date: Date, time: { hour: number; minute: number }): Date {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      time.hour,
      time.minute,
      0,
      0,
    );
  }
  /** Aggiunge in coda record di attività o un numero di attività predefinite; restituisce le attività inserite. */
  addTasks(data: number | TaskData | TaskData[] = 1, level?: number): Task[] {
    return this.addAt(this._tasks.length, data, level);
  }
  /**
   * Inserts at `position` (or appends). The trial measures the level against the row the new task
   * lands on: its level may not exceed the level of the row above it, and with no level given it
   * takes over the level of the row it pushes down (`invalidLevel` otherwise).
   */
  private addAt(
    position: number,
    data: number | TaskData | TaskData[],
    level?: number,
  ): Task[] {
    return runAddAt.call(this, position, data, level);
  }
  /** Aggiunge dipendenze dopo la validazione; rifiuta dipendenze da sé stesse, da antenati, da attività esterne o cicliche. Il ritardo non viene pianificato. */
  addDependency(
    dependencies:
      | TaskDependency<Task>
      | ITaskDependency
      | Array<TaskDependency<Task> | ITaskDependency>,
  ): void {
    runAddDependency.call(this, dependencies);
  }
  removeDependency(
    dependencies: TaskDependency<Task> | TaskDependency<Task>[],
  ): void {
    runRemoveDependency.call(this, dependencies);
  }
  /**
   * Replaces the dependencies of one task from the trial string grammar. The schedule is
   * deferred exactly like the trial: reads keep stale dates until a forcing change or
   * `resumeSchedule()` runs the scheduler again.
   */
  setLinks(task: Task, text: string, predecessor: boolean): void {
    runSetLinks.call(this, task, text, predecessor);
  }
  /** Dependency validation observed on the trial: no self, ancestor, unknown or cyclic links. */
  private validateLink(
    link: TaskDependency<Task>,
    batch: readonly TaskDependency<Task>[],
    excluding?: ReadonlySet<TaskDependency<Task>>,
  ): void {
    runValidateLink.call(this, link, batch, excluding);
  }
  private owns(task: Task | undefined): task is Task {
    return !!task && this._tasks[task.taskNumber] === task;
  }
  private findLink(from: Task, to: Task): TaskDependency<Task> | undefined {
    return runFindLink.call(this, from, to);
  }
  private addLink(link: TaskDependency<Task>): void {
    runAddLink.call(this, link);
  }
  private dropLink(link: TaskDependency<Task>): void {
    runDropLink.call(this, link);
  }
  private reindexLinks(): void {
    runReindexLinks.call(this);
  }
  /** Inserisce prima di un numero di attività positivo, o aggiunge in coda in corrispondenza di count; la radice non può essere spostata. */
  insertTasks(
    taskNumber: number,
    data: number | TaskData | TaskData[] = 1,
    level?: number,
  ): Task[] {
    if (
      !Number.isInteger(taskNumber) ||
      taskNumber < 1 ||
      taskNumber > this._tasks.length
    )
      throw new Error('invalidId');
    return this.addAt(taskNumber, data, level);
  }
  /** @remarks Usa direttamente il numero nella gerarchia, anche se le righe visualizzate sono ordinate. */
  insertTasksByRow(
    rowIndex: number,
    data: number | TaskData | TaskData[] = 1,
    level?: number,
  ): Task[] {
    return this.insertTasks(rowIndex, data, level);
  }
  /**
   * Trial-observed task-number lists: a numeric string is accepted like its number
   * (`removeTasks(['1'])` removes task 1), anything that is not a positive whole number is
   * `invalidId`.
   */
  private taskNumbers(values: unknown): number[] {
    return runTaskNumbers(values);
  }
  removeTasks(taskNumbers: number | number[]): void {
    runRemoveTasks.call(this, taskNumbers);
  }
  removeTasksByRange(taskNumber: number, count = 1): void {
    // Trial-observed: a range that reaches past the last task is `invalidCount`; the start row is
    // validated like a task number (`invalidId`).
    if (!Number.isInteger(count) || count < 1) throw new Error('invalidCount');
    if (
      !Number.isInteger(taskNumber) ||
      taskNumber < 1 ||
      taskNumber >= this._tasks.length
    )
      throw new Error('invalidId');
    if (taskNumber + count - 1 >= this._tasks.length)
      throw new Error('invalidCount');
    this.removeTasks(Array.from({ length: count }, (_, i) => taskNumber + i));
  }
  indentTasks(taskNumbers: number | number[]): void {
    runIndentTasks.call(this, taskNumbers);
  }
  indentTasksByRange(taskNumber: number, count = 1): void {
    this.indentTasks(Array.from({ length: count }, (_, i) => taskNumber + i));
  }
  outdentTasks(taskNumbers: number | number[]): void {
    runOutdentTasks.call(this, taskNumbers);
  }
  outdentTasksByRange(taskNumber: number, count = 1): void {
    this.outdentTasks(Array.from({ length: count }, (_, i) => taskNumber + i));
  }
  /** Ordina le righe visualizzate; renumber riscrive l'ordine della gerarchia e richiede keepStructure. */
  sort(
    fields: string[],
    ascendingStates?: boolean[],
    keepStructure = true,
    renumber = false,
  ): void {
    runSort.call(this, fields, ascendingStates, keepStructure, renumber);
  }
  /** Rebuilds parent links, numbering and rows from the level column, then schedules. */
  private rebuild(force: boolean): void {
    runRebuild.call(this, force);
  }
  /** Sospensione annidabile della propagazione delle dipendenze; la geometria delle singole attività modificate può comunque aggiornarsi. */
  suspendSchedule(): void {
    this.suspended++;
  }
  /** Rilascia un livello di sospensione; a profondità zero forza un ciclo di pianificazione, incluse le modifiche differite alle dipendenze. */
  resumeSchedule(): void {
    if (this.suspended > 0) this.suspended--;
    if (!this.suspended) this.schedule(true);
  }
  /**
   * Recomputes one task's own bar after an edit, without propagating to its successors or to the
   * project roll-up. A suspended trial edit still shows the edited task's new bar (probe 2 S7),
   * while the rest of the model stays at its previous dates until `resumeSchedule`.
   */
  private refreshSelf(task: Task): void {
    if (task === this.root) return;
    const time = task.duration?.time;
    if (time === undefined || !hasDate(task.start)) return;
    task._setDates(
      task.start,
      addTaskTime(this.calendarValue, task.start, time),
    );
    task._setLayout(task.start);
  }
  /**
   * Runs one full scheduling pass. `force` clears a pending predecessor-string deferral;
   * without it the pass is skipped while a deferral is pending, matching the trial.
   *
   * The pass mirrors the trial's anchor model: an automatic task starts at the layout baseline it
   * inherits (the project start for a top-level task, or its summary's own bar start one level
   * down), pushed by its predecessor constraints; a summary without a pinned edge rolls its bar
   * up over every task below it.
   */
  schedule(force = false, self?: Task): void {
    runSchedule.call(this, force, self);
  }
}

// TASK 102: declared data properties; the constructor stores the real values on every instance.
instanceProperties(
  Project,
  'calendarSettings',
  'currentDate',
  'layout',
  'root',
  'statusDate',
  'taskStyleRules',
  'timescale',
);
