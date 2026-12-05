import type { Worksheet } from '../core-internals.ts';
import { internals, recordView } from '../core-internals.ts';
import type {
  SettingsOwner,
  SettingValue,
  WorksheetSettingOptions,
} from './types.ts';
import { numeric } from './option-values.ts';
import { getWorksheetSetting } from './worksheet-get.ts';
import { setWorksheetSetting } from './worksheet-set.ts';

/**
 * Adapter for the Sheet Settings dialog. `Left Column` / `Top Row` and the two
 * `Stick to Edge` boxes are the second arguments of the public frozen-pane
 * setters; the trial documents stick-to-edge as `true` by default.
 */
export function worksheetSettingsOwner(sheet: Worksheet): SettingsOwner {
  const options: WorksheetSettingOptions = recordView(sheet.options ?? {});
  const defaults = recordView(sheet.defaults ?? {});
  // `options.gridline` is a live object in the core, so read and write it in place.
  const gridline = (): Record<string, unknown> =>
    recordView(options.gridline ?? {});
  // The dialog shows the index of the first scrolling cell relative to the
  // frozen band, which is the second argument of the public frozen setters.
  // The reference exposes no getter for the frozen anchor (it is the second
  // argument of `frozenColumnCount`), so read it from the sheet's stored state.
  const anchor = (axis: 'column' | 'row'): number => {
    const stored = internals(sheet).settings;
    const frozen =
      axis === 'column' ? sheet.frozenColumnCount() : sheet.frozenRowCount();
    const key = axis === 'column' ? 'leftCellIndex' : 'topCellIndex';
    return Math.max(0, numeric(stored?.[key], frozen) - frozen);
  };
  // Stick-to-edge lives in the same internal record the public setters write and
  // `toJSON()` serialises (as `frozenTrailingRowStickToEdge`); the trial exposes no option for it.
  const stick = (axis: 'column' | 'row'): boolean => {
    const stored = internals(sheet).settings;
    return (
      stored?.[
        axis === 'column'
          ? 'frozenTrailingColumnStickToEdge'
          : 'frozenTrailingRowStickToEdge'
      ] !== false
    );
  };
  // Internal (non-contract) view used for `settings` and `tabColor` reads/writes.
  const sheetInternals = internals(sheet);
  return {
    get(key: string): SettingValue {
      return getWorksheetSetting(
        key,
        sheet,
        options,
        defaults,
        gridline,
        anchor,
        stick,
        sheetInternals,
      );
    },
    set(key: string, value: SettingValue): void {
      setWorksheetSetting(
        key,
        value,
        sheet,
        options,
        defaults,
        gridline,
        sheetInternals,
      );
    },
  };
}
