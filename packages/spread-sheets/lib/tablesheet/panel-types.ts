export type PanelOptions = { showSource?: number; fieldAreaVisible?: boolean; groupAreaVisible?: boolean };
export type ViewColumn = { value?: string; name?: string; caption?: string; visible?: boolean };
export type SummaryField = { formula: string; caption?: string; slice?: string; relateTo?: string; [key: string]: unknown };
export type GroupEntry = { field: string; caption?: string; summaryFields?: SummaryField[]; [key: string]: unknown };
