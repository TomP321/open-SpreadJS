import type { Validator } from './sparkline-ex-validator-helpers.ts';
import {
  dateRangeValidator,
  firstSlotNot2D,
  singleValueValidator,
  numericValidator,
} from './sparkline-ex-validator-helpers.ts';
import { ReferenceValue } from '../calc/values.ts';
import { scalarAt } from './sparkline-ex-slots.ts';
export const VALIDATORS: Record<string, Validator> = {
  // TASK 124/126 (measured, anchor-context model): the trial's MONTH/YEAR sparkline classes
  // build their data from the anchor row's neighbourhood. On a sheet carrying data in the
  // anchor row (the sparklines-ex fixture: MONTHSPARKLINE(2024,1,G1:H31), YEARSPARKLINE(2024,G1:H90),
  // MONTHSPARKLINE(2024,3,I1:I31) with the data row present) a first-slot reference is
  // accepted; on a bare anchor (the battery grid) a multi-cell first-slot reference is
  // rejected (MONTHSPARKLINE(A1:A3,1,2) -> #VALUE!) and a reference error propagates
  // (MONTHSPARKLINE(D1,1,2) -> #DIV/0!).
  MONTHSPARKLINE: (slots, ctx, nearData) =>
    nearData ? dateRangeValidator(2)(slots) : firstSlotNot2D(slots),
  YEARSPARKLINE: (slots, ctx, nearData) =>
    nearData ? dateRangeValidator(1)(slots) : firstSlotNot2D(slots),
  PARETOSPARKLINE: singleValueValidator(1),
  // TASK 124 (measured, bare anchor): PROGRESSSPARKLINE requires numeric scalars with minimum <
  // maximum; text, references and reversed numbers answer #VALUE! (PROGRESSSPARKLINE(0,-1,...)).
  // TASK 126 (measured on the data-rich fixture grid): with data in the anchor row the trial
  // only checks the numeric progress/current slot (slot 1) and builds the bar/band from the
  // neighbourhood (PROGRESSSPARKLINE(0.6,0), PROGRESSSPARKLINE(0.75,1,"bar","band",false) ->
  // object; PROGRESSSPARKLINE(0.5,"pie") stays #VALUE!).
  PROGRESSSPARKLINE: (slots, ctx, nearData) => {
    if (nearData) return numericValidator(1)(slots);
    for (let index = 0; index < slots.count(); index++) {
      const value = slots.raw(index);
      if (value instanceof ReferenceValue) return false;
      if (typeof value === 'string') {
        if (value.trim() === '' || !Number.isFinite(Number(value)))
          return false;
      } else if (typeof value !== 'number' || !Number.isFinite(value))
        return false;
    }
    return Number(scalarAt(slots, 0)) < Number(scalarAt(slots, 1));
  },
  // TASK 126: on a data-rich anchor row the trial also accepts wider planned/actual blocks
  // (LOLLIPOPVARISPARKLINE(I1:J3,J1:J3,2)); on a bare anchor only single-column pairs pass
  // (LOLLIPOPVARISPARKLINE(B1:C3,1,2) -> #VALUE!, TASK 124). The scalar index stays checked
  // in both modes (LOLLIPOPVARISPARKLINE(I1:I3,J1:J3,I1) -> #VALUE!).
  LOLLIPOPVARISPARKLINE: (slots, ctx, nearData) => {
    const index = Number(scalarAt(slots, 2));
    if (!Number.isFinite(index) || index < 1) return false;
    if (nearData) return true;
    for (const slot of [0, 1])
      if ((slots.rows(slot) ?? []).some((row) => row.length > 1)) return false;
    const width = (column: number) =>
      (slots.rows(column) ?? []).reduce(
        (widest, row) => Math.max(widest, row.length),
        0,
      );
    return index <= width(0) + width(1);
  },
  // TASK 124 (measured): HISTOGRAMSPARKLINE and RANGEBLOCKSPARKLINE require a reference/array
  // in the data slot; plain scalars answer #VALUE! (HISTOGRAMSPARKLINE(1,2,3) -> #VALUE!).
  HISTOGRAMSPARKLINE: (slots) => slots.rows(0) !== null,
  RANGEBLOCKSPARKLINE: (slots) => slots.rows(0) !== null,
  // Observed on the trial: `min < max` and the current value inside that range.
  GAUGEKPISPARKLINE: (slots) => {
    const min = Number(scalarAt(slots, 2)),
      max = Number(scalarAt(slots, 3)),
      current = Number(scalarAt(slots, 1));
    return (
      Number.isFinite(min) &&
      Number.isFinite(max) &&
      Number.isFinite(current) &&
      min < max &&
      current >= min &&
      current <= max
    );
  },
};
