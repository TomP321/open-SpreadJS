export interface FormattedData {
  conditionalForeColor?: string;
  value?: string;
  content?: { type: string; value: string }[];
  [key: string]: unknown;
}
