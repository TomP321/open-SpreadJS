export interface SparkField {
  key: string;
  /** Dialog label (trial text, e.g. `PlannedValue:`). */
  label: string;
  /** `range` gets the trial's range-picker button; the value goes into the formula verbatim. */
  kind: 'range' | 'text' | 'number' | 'select';
  /** Default formula token (inserted verbatim; empty slot renders as the trial's empty argument). */
  def: string;
  options?: { text: string; value: string }[];
}

export interface SparkDialogSpec {
  /** Trial dialog title for this type, transcribed from the running UI (TASK 93/144). */
  title: string;
  /** Dialog fields in trial order (the Location Range row is appended by the body). */
  fields: SparkField[];
  /** Builds the formula body (without `=FN(`) from the raw field values. */
  args: (values: Record<string, string>) => string[];
}

export const raw = (values: Record<string, string>, key: string): string =>
  String(values[key] ?? '');
