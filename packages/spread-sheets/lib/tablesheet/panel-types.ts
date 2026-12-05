export type PanelOptions = {
  showSource?: number;
  fieldAreaVisible?: boolean;
  groupAreaVisible?: boolean;
};
export interface ViewColumn {
  value?: string;
  name?: string;
  caption?: string;
  visible?: boolean;
}
export interface SummaryField {
  formula: string;
  caption?: string;
  slice?: string;
  relateTo?: string;
  [key: string]: unknown;
}
export interface GroupEntry {
  field: string;
  caption?: string;
  summaryFields?: SummaryField[];
  [key: string]: unknown;
}
