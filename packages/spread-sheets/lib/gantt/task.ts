import { type Duration } from './mapping.ts';
import { TaskDependency } from './dependency.ts';
import { instanceProperties } from '../not-implemented.ts';
import { asRecord } from '../object-access.ts';
import type { Project } from './project.ts';
import { type OptionalDate, type TaskScheduleMode } from './project-types.ts';
import { setStart } from './task-start.ts';
import { setFinish } from './task-finish.ts';
import { setDuration } from './task-duration.ts';
import {
  getCompleteThrough,
  getStartDisplayed,
  getFinishDisplayed,
} from './task-display.ts';

/** Attività pianificata o nodo di riepilogo. Modificala tramite le proprietà tipizzate per consentire al progetto di propagare le modifiche alla pianificazione. */
export class Task {
  // TASK 102: `name`/`parent` are declared data properties; the prototype carries the standard
  // lazy accessors (reads before any assignment answer `undefined`, as in the trial), and
  // outline/`addTasks` code stores real values on the instance.
  declare name?: string;
  private modeValue: TaskScheduleMode = 'Auto';
  get mode(): TaskScheduleMode {
    return this.modeValue;
  }
  set mode(value: TaskScheduleMode) {
    this.modeValue = value === 'Manual' ? 'Manual' : 'Auto';
    this.project?.schedule(true);
  }
  private completeValue = 0;
  /** The trial setter clamps to [0,1] while addTasks data stores the raw value. */
  get complete(): number {
    return this.completeValue;
  }
  set complete(value: number) {
    this.completeValue = Math.max(0, Math.min(1, value));
    this.project?.schedule(false);
  }
  level = 1;
  /** Numero nella gerarchia (radice = 0), che può differire da rowIndex dopo l'ordinamento. */
  taskNumber = 0;
  /** Riga visualizzata con indice a partire da 0. */
  rowIndex = 0;
  private _children: Task[] = [];
  /** A cloned array, as declared by the official d.ts. */
  get children(): Task[] {
    return this._children.slice();
  }
  /** Live child list for the owning project's internal outline operations. */
  _childList(): Task[] {
    return this._children;
  }
  declare parent?: Task;
  private startValue?: OptionalDate;
  private finishValue?: OptionalDate;
  /**
   * Trial-observed: an explicit `start`/`finish` assignment on a summary pins that edge, and the
   * pin survives later passes (`outdentTasks`, `startDate` and child edits leave it alone).
   */
  private startPinned = false;
  private finishPinned = false;
  /**
   * Trial-observed: a duration written through the setter pins the bar length. A summary then
   * keeps exactly that length even when its children reach further (`summary:durationSetter
   * Unpinned`/`Narrower`), while a duration supplied in `addTasks` data does not pin and the bar
   * keeps rolling up over the children (`summary:durationData*`).
   */
  private durationPinned = false;
  /** Start of this task's own bar as the last layout pass computed it; children inherit it. */
  private layoutStart?: Date;
  /** Inizio pianificato; assegnare l'inizio di un'attività di riepilogo ne fissa il limite iniziale. */
  get start(): OptionalDate {
    return this.startValue;
  }
  set start(value: OptionalDate) {
    setStart.call(this, value);
  }
  /** Fine pianificata; assegnare la fine di un'attività di riepilogo ne fissa il limite finale. */
  get finish(): OptionalDate {
    return this.finishValue;
  }
  set finish(value: OptionalDate) {
    setFinish.call(this, value);
  }
  private durationValue: Duration | null | undefined;
  private milestoneValue?: boolean;
  private styleValue?: Record<string, unknown>;
  constructor(private project?: Project) {}
  /** Durata lavorativa; l'assegnazione accetta un numero, un testo di durata o un oggetto e fissa la durata di un'attività di riepilogo. */
  get duration(): Duration | null | undefined {
    return this.durationValue;
  }
  set duration(value: number | string | Duration | null) {
    setDuration.call(this, value);
  }
  /** Trial-observed: derived from the displayed start, duration and complete; assignment is ignored. */
  get completeThrough(): OptionalDate {
    return getCompleteThrough.call(this);
  }
  set completeThrough(_value: OptionalDate) {
    /* the trial ignores assignment and keeps the derived value */
  }
  /** @remarks Gli stili personalizzati delle barre sono conservati sull'attività ma non interpretati dal renderer. */
  get style(): Record<string, unknown> | undefined {
    return this.styleValue;
  }
  set style(value: Record<string, unknown> | undefined) {
    this.styleValue = value;
  }
  get predecessorDependencies(): TaskDependency<Task>[] {
    return this.project
      ? this.project.dependencies.filter((d) => d.to === this)
      : [];
  }
  get successorDependencies(): TaskDependency<Task>[] {
    return this.project
      ? this.project.dependencies.filter((d) => d.from === this)
      : [];
  }
  /** Numeri delle attività e tipi di dipendenza separati da virgole; le assegnazioni differiscono la pianificazione e scartano i suffissi di ritardo. */
  get predecessors(): string {
    return this.predecessorDependencies
      .map((d) => `${d.from.taskNumber}${d.type === 'FS' ? '' : d.type}`)
      .join(',');
  }
  set predecessors(value: string) {
    this.project?.setLinks(this, value, true);
  }
  /** Numeri delle attività successive e tipi di dipendenza separati da virgole; le assegnazioni differiscono la pianificazione. */
  get successors(): string {
    return this.successorDependencies
      .map((d) => `${d.to.taskNumber}${d.type === 'FS' ? '' : d.type}`)
      .join(',');
  }
  set successors(value: string) {
    this.project?.setLinks(this, value, false);
  }
  get startDisplayed(): OptionalDate {
    return getStartDisplayed.call(this);
  }
  get finishDisplayed(): OptionalDate {
    return getFinishDisplayed.call(this);
  }
  getValue(property: string): unknown {
    return asRecord(this)[property];
  }
  /** @remarks Non implementato; usa invece i setter delle proprietà tipizzate. */
  setValue(_property: string, _value: unknown): void {
    /* trial-observed no-op */
  }
  get isSummary(): boolean {
    return this._children.length > 0;
  }
  get isMilestone(): boolean | undefined {
    if (this.milestoneValue !== undefined) return this.milestoneValue;
    return this.durationValue === undefined || this.durationValue === null
      ? undefined
      : this.durationValue.time === 0;
  }
  set isMilestone(value: boolean) {
    this.milestoneValue = value;
  }
  get isNormal(): boolean {
    return !this.isSummary && !this.isMilestone;
  }
  /** Update a duration without triggering another scheduling pass. */
  _setDuration(value: Duration | null | undefined): void {
    this.durationValue = value;
  }
  _setComplete(value: number): void {
    this.completeValue = value;
  }
  _setDates(start: OptionalDate, finish: OptionalDate): void {
    this.startValue = start;
    this.finishValue = finish;
  }
  _setMode(value: TaskScheduleMode): void {
    this.modeValue = value;
  }
  _startPinned(): boolean {
    return this.startPinned;
  }
  _finishPinned(): boolean {
    return this.finishPinned;
  }
  _durationPinned(): boolean {
    return this.durationPinned;
  }
  _layout(): Date | undefined {
    return this.layoutStart;
  }
  _setLayout(date: Date | undefined): void {
    this.layoutStart = date;
  }
  _clearPins(): void {
    this.startPinned = false;
    this.finishPinned = false;
    this.durationPinned = false;
  }
}
instanceProperties(Task, 'name', 'parent', 'level', 'rowIndex', 'taskNumber');
