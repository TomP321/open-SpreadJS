import { type Duration } from './mapping.ts';
import { TaskDependency } from './dependency.ts';
import { instanceProperties } from '../not-implemented.ts';
import { asRecord } from '../object-access.ts';
import type { Project } from './project.ts';
import { type OptionalDate, type TaskScheduleMode } from './project-types.ts';
import { setStart } from './task-start.ts';
import { setFinish } from './task-finish.ts';
import { setDuration } from './task-duration.ts';
import { getCompleteThrough, getStartDisplayed, getFinishDisplayed } from './task-display.ts';

/** A scheduled task or summary node. Edit through typed properties so the owning project can propagate scheduling changes. */
export class Task {
  // TASK 102: `name`/`parent` are declared data properties; the prototype carries the standard
  // lazy accessors (reads before any assignment answer `undefined`, as in the trial), and
  // outline/`addTasks` code stores real values on the instance.
  declare name?: string;
  private modeValue: TaskScheduleMode = 'Auto';
  get mode(): TaskScheduleMode { return this.modeValue; }
  set mode(value: TaskScheduleMode) {
    this.modeValue = value === 'Manual' ? 'Manual' : 'Auto';
    this.project?.schedule(true);
  }
  private completeValue = 0;
  /** The trial setter clamps to [0,1] while addTasks data stores the raw value. */
  get complete(): number { return this.completeValue; }
  set complete(value: number) {
    this.completeValue = Math.max(0, Math.min(1, value));
    this.project?.schedule(false);
  }
  level = 1;
  /** Outline number (root = 0), which can differ from rowIndex after sorting. */
  taskNumber = 0;
  /** Zero-based display row. */
  rowIndex = 0;
  private _children: Task[] = [];
  /** A cloned array, as declared by the official d.ts. */
  get children(): Task[] { return this._children.slice(); }
  /** Live child list for the owning project's internal outline operations. */
  _childList(): Task[] { return this._children; }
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
  /** Scheduled start; assigning a summary start pins its edge. */
  get start(): OptionalDate { return this.startValue; }
  set start(value: OptionalDate) { setStart.call(this, value); }
  /** Scheduled finish; assigning a summary finish pins its edge. */
  get finish(): OptionalDate { return this.finishValue; }
  set finish(value: OptionalDate) { setFinish.call(this, value); }
  private durationValue: Duration | null | undefined;
  private milestoneValue?: boolean;
  private styleValue?: Record<string, unknown>;
  constructor(private project?: Project) {}
  /** Working duration; assignment accepts a number, duration text or object and pins a summary length. */
  get duration(): Duration | null | undefined { return this.durationValue; }
  set duration(value: number | string | Duration | null) { setDuration.call(this, value); }
  /** Trial-observed: derived from the displayed start, duration and complete; assignment is ignored. */
  get completeThrough(): OptionalDate { return getCompleteThrough.call(this); }
  set completeThrough(_value: OptionalDate) { /* the trial ignores assignment and keeps the derived value */ }
  /** @remarks Custom bar styles are stored on the task but not interpreted by the painter. */
  get style(): Record<string, unknown> | undefined { return this.styleValue; }
  set style(value: Record<string, unknown> | undefined) { this.styleValue = value; }
  get predecessorDependencies(): TaskDependency<Task>[] {
    return this.project ? this.project.dependencies.filter(d => d.to === this) : [];
  }
  get successorDependencies(): TaskDependency<Task>[] {
    return this.project ? this.project.dependencies.filter(d => d.from === this) : [];
  }
  /** Comma-separated task numbers and link types; assignments defer scheduling and discard lag suffixes. */
  get predecessors(): string {
    return this.predecessorDependencies.map(d => `${d.from.taskNumber}${d.type === 'FS' ? '' : d.type}`).join(',');
  }
  set predecessors(value: string) { this.project?.setLinks(this, value, true); }
  /** Comma-separated successor task numbers and link types; assignments defer scheduling. */
  get successors(): string {
    return this.successorDependencies.map(d => `${d.to.taskNumber}${d.type === 'FS' ? '' : d.type}`).join(',');
  }
  set successors(value: string) { this.project?.setLinks(this, value, false); }
  get startDisplayed(): OptionalDate { return getStartDisplayed.call(this); }
  get finishDisplayed(): OptionalDate { return getFinishDisplayed.call(this); }
  getValue(property: string): unknown { return (asRecord(this))[property]; }
  /** @remarks Not implemented; use the typed property setters instead. */
  setValue(_property: string, _value: unknown): void { /* trial-observed no-op */ }
  get isSummary(): boolean { return this._children.length > 0; }
  get isMilestone(): boolean | undefined {
    if (this.milestoneValue !== undefined) return this.milestoneValue;
    return this.durationValue === undefined || this.durationValue === null
      ? undefined : this.durationValue.time === 0;
  }
  set isMilestone(value: boolean) { this.milestoneValue = value; }
  get isNormal(): boolean { return !this.isSummary && !this.isMilestone; }
  /** Update a duration without triggering another scheduling pass. */
  _setDuration(value: Duration | null | undefined): void { this.durationValue = value; }
  _setComplete(value: number): void { this.completeValue = value; }
  _setDates(start: OptionalDate, finish: OptionalDate): void { this.startValue = start; this.finishValue = finish; }
  _setMode(value: TaskScheduleMode): void { this.modeValue = value; }
  _startPinned(): boolean { return this.startPinned; }
  _finishPinned(): boolean { return this.finishPinned; }
  _durationPinned(): boolean { return this.durationPinned; }
  _layout(): Date | undefined { return this.layoutStart; }
  _setLayout(date: Date | undefined): void { this.layoutStart = date; }
  _clearPins(): void { this.startPinned = false; this.finishPinned = false; this.durationPinned = false; }
}
instanceProperties(Task, 'name', 'parent', 'level', 'rowIndex', 'taskNumber');
