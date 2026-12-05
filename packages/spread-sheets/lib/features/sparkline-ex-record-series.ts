import type { Recorder } from './sparkline-ex-recorder-types.ts';
import type { SparklineOptions } from './sparkline-setting.ts';
import { sparklineDefaults } from './sparkline-setting.ts';
import { scalarAt, numericOf, flatAt } from './sparkline-ex-slots.ts';
/** LINE/COLUMN/WINLOSS share the trial's series record (type 0/1/2). */
function seriesRecord(type: number): Recorder {
  return (slots, ctx) => {
    const setting: SparklineOptions = { ...sparklineDefaults };
    const raw = scalarAt(slots, 4);
    if (typeof raw === 'string' && raw) {
      try {
        Object.assign(setting, JSON.parse(raw));
      } catch {
        /* unrecognised settings use defaults, as the trial */
      }
    }
    const dateRows = slots.rows(2);
    return {
      values: slots.rows(0) ?? [],
      dataOrientation: scalarAt(slots, 1) ?? 1,
      data: slots.area(0),
      dataSheetName: slots.sheetName(0) ?? ctx?.sheet.name(),
      dateAxisData: dateRows ?? null,
      dateAxisDataSheetName: dateRows
        ? (slots.sheetName(2) ?? ctx?.sheet.name())
        : null,
      dateAxisOrientation: scalarAt(slots, 3) ?? null,
      dateValues: numericOf(flatAt(slots, 2)),
      displayDateAxis: dateRows ? true : null,
      setting: { options: setting },
      sparklineType: type,
    };
  };
}

export const seriesRecorders: Record<string, Recorder> = {
  COLUMNSPARKLINE: seriesRecord(1),
  LINESPARKLINE: seriesRecord(0),
  WINLOSSSPARKLINE: seriesRecord(2),
};
