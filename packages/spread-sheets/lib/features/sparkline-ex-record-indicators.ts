import type { Recorder } from './sparkline-ex-recorder-types.ts';
import { scalarAt, rangeAt } from './sparkline-ex-slots.ts';
/** One labelled gauge value (the trial stores font and label per value). */
function gaugeOption(
  value: unknown,
  label: unknown,
  font: string,
): Record<string, unknown> {
  return {
    value: value ?? null,
    label: label === undefined || label === null ? (value ?? null) : label,
    font,
    fontAfterZoom: null,
  };
}

export const indicatorRecorders: Record<string, Recorder> = {
  GAUGEKPISPARKLINE: (slots) => ({
    targetValueOption: gaugeOption(
      scalarAt(slots, 0),
      scalarAt(slots, 5),
      '16px Calibri',
    ),
    currentValueOption: gaugeOption(
      scalarAt(slots, 1),
      scalarAt(slots, 6),
      'bold 22px Calibri',
    ),
    minValueOption: gaugeOption(
      scalarAt(slots, 2),
      scalarAt(slots, 7),
      '12px Calibri',
    ),
    maxValueOption: gaugeOption(
      scalarAt(slots, 3),
      scalarAt(slots, 8),
      '12px Calibri',
    ),
    gaugeType: scalarAt(slots, 13) ?? 0,
    minAngle: scalarAt(slots, 10) ?? -90,
    maxAngle: scalarAt(slots, 11) ?? 90,
    radiusRatio: scalarAt(slots, 12) ?? 0,
    ranges: rangeAt(slots, 14),
    showLabel: scalarAt(slots, 4) ?? true,
  }),
  PROGRESSSPARKLINE: (slots) => {
    const value = Number(scalarAt(slots, 0));
    return {
      bandColor: scalarAt(slots, 3) ?? 'Accent 1 80',
      barColor: scalarAt(slots, 2) ?? 'Accent 1',
      mode: scalarAt(slots, 1) ?? 0,
      progress: Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0,
      showValue: scalarAt(slots, 4) ?? true,
    };
  },
  RANGEBLOCKSPARKLINE: (slots, ctx) => ({
    bindingObject: scalarAt(slots, 1),
    templateRange: slots.area(0),
    templateSheetName: slots.sheetName(0) ?? ctx?.sheet.name(),
  }),
};
