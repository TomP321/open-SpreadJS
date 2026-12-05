export interface DateGroupSpec {
  by: number;
  groupInterval?: number;
  start?: Date;
  end?: Date;
}
export interface NumberGroupSpec {
  by: number;
  start?: number;
  end?: number;
}
export interface TextGroupSpec {
  fieldName: string;
  groupItems: Record<string, (string | number)[]>;
}

export interface DerivedColumn {
  /** Item text per source row (null when the row matches no group). */
  column: (string | null)[];
  /** Display item texts in cache order. */
  items: string[];
  /** `fieldGroup` block written to the pivot cache JSON. */
  fieldGroup: Record<string, unknown>;
  /** IFieldInfo start/end dates for date groups. */
  start?: Date;
  end?: Date;
}
