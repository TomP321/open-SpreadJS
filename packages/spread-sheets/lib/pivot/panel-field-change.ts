import { PivotDataType, PivotTableFieldType } from './types.ts';
import type { PanelState } from './panel-state.ts';

export const panelFieldChange = {
  /** Place a not-yet-used field: numbers go to Values (captioned `Sum of X`
   *  like the trial), everything else to Row Labels. */
  placeField(sourceName: string, dataType: PivotDataType, area?: number): void {
    const target =
      area ??
      (dataType === PivotDataType.number
        ? PivotTableFieldType.valueField
        : PivotTableFieldType.rowField);
    this.change(() => {
      if (target === PivotTableFieldType.valueField)
        this.pivot?.add(sourceName, `Sum of ${sourceName}`, target);
      else this.pivot?.updateField(sourceName, target);
    });
  },
} satisfies ThisType<PanelState>;
