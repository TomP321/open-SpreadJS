export interface BuildInput {
  chartType: number;
  dataRange: string;
  sheetName: string;
  orientation: number;
  name: string;
  /** True when the application passed `dataOrientation` (wins over the trial header rules). */
  explicitOrientation?: boolean;
}
