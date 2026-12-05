import type { Workbook } from '../core-internals.ts';
import { recordView } from '../core-internals.ts';
import type { SettingsOwner, SettingValue } from './types.ts';
import { numeric, scalar } from './option-values.ts';

/** Adapter for the Spread Settings dialog (workbook options + undo manager). */
export function workbookSettingsOwner(workbook: Workbook): SettingsOwner {
  const options = recordView(workbook.options ?? {});
  return {
    get(key: string): SettingValue {
      switch (key) {
        case 'useMobileScrollbar':
          return options.scrollbarAppearance === 1;
        case 'maxUndoRedoStackSize':
          return numeric(workbook.undoManager?.()?.maxSize?.(), 2147483647);
        case 'tabStripRatio':
          return Math.round(numeric(options.tabStripRatio, 0.5) * 100);
        case 'builtInFileIcons':
        case 'defaultSheetTabStyles':
          return '';
        default:
          return scalar(options[key]);
      }
    },
    set(key: string, value: SettingValue): void {
      switch (key) {
        case 'useMobileScrollbar':
          options.scrollbarAppearance = value ? 1 : 0;
          return;
        case 'maxUndoRedoStackSize':
          workbook
            .undoManager?.()
            ?.maxSize?.(Math.max(0, Math.floor(numeric(value, 2147483647))));
          return;
        case 'tabStripRatio':
          options.tabStripRatio = Math.min(
            1,
            Math.max(0.01, numeric(value, 50) / 100),
          );
          return;
        case 'showVerticalScrollbar':
        case 'showHorizontalScrollbar':
          options[key] =
            value === 'auto' || value === 'auto '
              ? 'auto'
              : value === true || value === 'true';
          return;
        case 'builtInFileIcons':
        case 'defaultSheetTabStyles':
          return;
        default:
          options[key] = value;
          return;
      }
    },
  };
}
