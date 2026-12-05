import type { Task } from '../project.ts';
import type {
  GanttGridlines,
  IProgressLine,
  Timescale,
} from '../appearance.ts';
import type { GanttArrow } from './arrows.ts';

export interface GanttChartTask {
  task: Task;
  /** Grid row of the task, i.e. the row band that holds this task's bar. */
  row: number;
}

export interface GanttChartDrawOptions {
  ctx: CanvasRenderingContext2D;
  /** Chart rectangle in canvas coordinates (header + body); x is one pixel right of the splitter. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Timescale whose zoomFactor drives the day width. */
  timescale: Timescale;
  /** Date whose 00:00 sits at the left edge of the chart. */
  originDate: Date;
  /** Horizontal scroll of the chart in pixels. */
  scrollX?: number;
  /** Tasks with their grid rows; rows outside the band are skipped. */
  tasks: GanttChartTask[];
  /** Canvas y of the first visible task row's top edge. */
  rowsTop: number;
  rowHeight: number;
  /** Vertical scroll of the rows in pixels. */
  scrollY?: number;
  /** Total task rows, used for the black border below the last row. */
  rowCount: number;
  /** Pixel height of the timescale header band (two tiers); defaults to 40. */
  headerHeight?: number;
  /** Date of the "today" gridline, or undefined to skip it. */
  currentDate?: Date;
  /** The sheet's gridline styles; drives the current-date line and styled row lines. */
  gridlines?: GanttGridlines;
  /** Project start/finish dates for the dashed vertical gridlines. */
  projectStart?: Date;
  projectFinish?: Date;
  /** Dependency connectors to paint between the gridlines and the taskbars. */
  arrows?: GanttArrow[];
  /** The sheet's progress line; drawn only when its `display` flag is set. */
  progressLine?: IProgressLine;
  /** `project.statusDate` — the reference date for a `statusDate`-based progress line. */
  statusDate?: Date | null;
}
