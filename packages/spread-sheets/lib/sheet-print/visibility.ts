import type { Worksheet } from '../worksheet.ts';
import { Events } from '../events.ts';

export function visible(
  sheet: Worksheet,
  value?: number | boolean,
): number | Worksheet {
  if (value === undefined) return Number(sheet.settings.visible);
  const old = sheet.settings.visible;
  let next: number;
  if (value === true) next = 1;
  else if (value === false) next = 0;
  else next = value;
  const info = {
    sheetName: sheet.sheetName,
    sheetIndex: sheet.parent?.getSheetIndex(sheet.sheetName) ?? -1,
    propertyName: 'visible',
    oldValue: old,
    newValue: next,
    cancel: false,
  };
  sheet._emit(Events.SheetChanging, info);
  if (!info.cancel) {
    sheet.settings.visible = next;
    sheet.invalidateLayout();
    // TASK 157 (`.probe/t157/k2f-hide-rule.mjs`, measured on the 19.2.5 trial): hiding the
    // ACTIVE sheet moves the activation — the first VISIBLE sheet after the hidden index,
    // else the last visible one before it; when no sheet stays visible the trial leaves the
    // workbook with `getActiveSheetIndex() === -1` and `getActiveSheet()` without a result.
    // The narrow WorkbookHost does not declare the activation hooks and private active index used by this path.
    const wb = sheet.parent as unknown as {
      getActiveSheetIndex?: () => number;
      getSheet?: (i: number) => Worksheet | undefined;
      getSheetCount?: () => number;
      getSheetIndex?: (name: string) => number;
      _setActiveSheetIndex?: (index: number, silent: boolean) => void;
      active?: number;
    };
    if (
      !next &&
      wb &&
      typeof wb.getActiveSheetIndex === 'function' &&
      typeof wb.getSheetCount === 'function'
    ) {
      const index =
        wb.getSheetCount() > 0
          ? (wb.getSheetIndex?.(sheet.sheetName) ?? -1)
          : -1;
      if (index >= 0 && wb.getActiveSheetIndex() === index) {
        const count = wb.getSheetCount();
        let target = -1;
        for (let i = index + 1; i < count; i++)
          if (wb.getSheet?.(i)?.settings.visible) {
            target = i;
            break;
          }
        if (target < 0)
          for (let i = index - 1; i >= 0; i--)
            if (wb.getSheet?.(i)?.settings.visible) {
              target = i;
              break;
            }
        if (target >= 0) wb._setActiveSheetIndex?.(target, false);
        else wb.active = -1;
      }
    }
    sheet._emit(Events.SheetChanged, info);
  }
  return sheet;
}
