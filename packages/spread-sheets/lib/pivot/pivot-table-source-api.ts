import type { ISourceFieldInfo, PivotSource } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotSourceApiMethods = {
  /**
   * The trial reports a table source as `=name` and a range source verbatim as
   * entered (a dialog-created `=Sheet!$A$1:$F$5` keeps its `=` and `$`).
   */
  getSource(): PivotSource {
    if (typeof this.sourceInput === 'string' && this.sourceInput) {
      const isTable = this.resolved && this.resolved.ref.startsWith('=');
      return isTable ? this.resolved!.ref : this.sourceInput;
    }
    return this.resolved?.ref ?? this.sourceInput;
  },
  get dataSource(): string {
    return String(this.getSource());
  },
  updateSource(source?: PivotSource): void {
    if (source !== undefined) this.sourceInput = source;
    this._buildCache();
    this._apply();
  },
  getSourceFields(): ISourceFieldInfo[] {
    if (!this.resolved) return [];
    return this.cache.fields.map((field) => {
      const info: ISourceFieldInfo = { name: field.name };
      if (this.derived.has(field.name)) info.fieldType = 1; /* isGroupField */
      else if (this.calcFields.has(field.name))
        info.fieldType = 0; /* isCalcField */
      return info;
    });
  },
} satisfies ThisType<PivotTableState>;
export interface PivotSourceApiApi {
  /**
   * The trial reports a table source as `=name` and a range source verbatim as
   * entered (a dialog-created `=Sheet!$A$1:$F$5` keeps its `=` and `$`).
   */
  getSource(): PivotSource;
  readonly dataSource: string;
  /** Ricostruisce la cache sorgente e riscrive il report; ometti la sorgente per riutilizzare il riferimento esistente. */
  updateSource(source?: PivotSource): void;
  getSourceFields(): ISourceFieldInfo[];
}
