/** One column of the task grid on the left part of a GanttSheet. */
export type GanttColumn = {
  /** Task field the column reads and writes. */
  field: string;
  /** Column header caption shown in the trial. */
  caption: string;
  /** Default column width in pixels. */
  width: number;
};

/** The task fields a bound data view may carry, matched case-insensitively by column name. */
export const TASK_FIELDS = new Set([
  'name',
  'start',
  'finish',
  'duration',
  'mode',
  'complete',
  'predecessors',
  'successors',
  'ismilestone',
  'milestone',
  'level',
  'tasknumber',
]);

/** The trial's default task grid columns (widths measured from the trial rendering). */
export const DEFAULT_GANTT_COLUMNS: GanttColumn[] = [
  { field: 'tasknumber', caption: 'NO.', width: 60 },
  { field: 'name', caption: 'Task Name', width: 200 },
  { field: 'duration', caption: 'Duration', width: 90 },
  { field: 'start', caption: 'Start', width: 110 },
  { field: 'finish', caption: 'Finish', width: 110 },
  { field: 'predecessors', caption: 'Predecessors', width: 120 },
];

export const isDate = (value: unknown): value is Date =>
  value instanceof Date && !Number.isNaN(value.getTime());

/** The subset of the canvas renderer a GanttSheet paints against (structural to avoid an import cycle). */
export type GanttRenderer = {
  zoom: number;
  headerWidth: number;
  headerHeight: number;
  viewWidth: number;
  viewHeight: number;
  scrollX: number;
  scrollY: number;
};
