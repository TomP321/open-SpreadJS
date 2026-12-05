/** Options accepted by `GanttSheet.bindGanttView`. Mirrors the trial `IGanttSheetOptions`. */
export type IGanttSheetOptions = {
  enableGanttColumn?: boolean;
  allowAddNew?: boolean;
  sheetTabColor?: string;
  defaultMode?: 'Auto' | 'Manual';
};

/** One gridline descriptor used by the progress-line style. */
export type GanttGridline = { lineColor: string; lineType: number };
/** A single progress point on the progress line. */
export type IProgressPointStyle = { shape: string; color: string };
/** The routing behaviour of a progress-line path. */
export type IProgressLinePathType = {
  returnToReferenceDate: boolean;
  pointConnectionType: 'orthogonal' | 'diagonal';
};
/** The style of the progress-line date label. */
export type IProgressLineDateLabelStyle = {
  display: boolean;
  format: string;
  font: string;
};
/** Configuration of the progress line drawn across the chart. */
export type IProgressLine = {
  display: boolean;
  referenceDate: 'statusDate' | 'currentDate';
  pathType: IProgressLinePathType;
  lineStyle: GanttGridline;
  pointStyle: IProgressPointStyle;
  dateLabelStyle?: IProgressLineDateLabelStyle;
};
