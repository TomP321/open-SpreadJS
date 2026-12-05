import { GeneralSlicerData } from './general-data.ts';
import type { PivotSlicerTarget } from './pivot-slicer-target.ts';

/** Slicer data backed by one pivot field: exclusive items are the field's distinct values. */
export class PivotSlicerData extends GeneralSlicerData {
  /** Cache key per exclusive display text (same index as the data rows). */
  keys: string[] = [];
  private pushing = false;

  constructor(
    private target: () => PivotSlicerTarget | undefined,
    private sourceField: string,
  ) {
    super([], [sourceField]);
    this.refresh();
  }

  /** Rebuild the item list from the pivot cache (no event, no pivot push). */
  refresh(): void {
    const items = this.target()?._slicerFieldItems(this.sourceField) ?? [];
    this.keys = items.map((item) => item.key);
    this.columnNames = [this.sourceField];
    this.data = items.map((item) => [item.text]);
  }

  /** Trial: an item greys out when no row survives the OTHER slicers' selections. */
  hasRowForOtherColumns(columnName: string, exclusiveIndex: number): boolean {
    if (columnName !== this.sourceField) return true;
    const key = this.keys[exclusiveIndex];
    if (key === undefined) return false;
    return (
      this.target()?._slicerItemHasData(
        this.sourceField,
        key,
        this.sourceField,
      ) ?? true
    );
  }

  protected override notifyFiltered(isPreview: boolean): void {
    super.notifyFiltered(isPreview);
    if (this.pushing) return;
    this.pushing = true;
    try {
      const selected = this.getSelectedIndexes(this.sourceField);
      const keys =
        selected === null
          ? null
          : selected
              .map((index) => this.keys[index])
              .filter((key): key is string => key !== undefined);
      this.target()?._setSlicerSelection(
        this.sourceField,
        keys && keys.length === this.keys.length ? null : keys,
      );
    } finally {
      this.pushing = false;
    }
  }
}
