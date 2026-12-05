import type { Worksheet } from '../worksheet.ts';
import type { JsonRecord } from '../serialization.ts';

/** Options Proxy used by the `Worksheet` constructor: any set repaints. */
export function _invalidatingProxy<T extends object>(
  sheet: Worksheet,
  target: T,
): T {
  return new Proxy(target, {
    set: (t, key, value) => {
      Reflect.set(t, key, value);
      sheet.invalidateLayout();
      return true;
    },
  });
}

/** `defaults` Proxy used by the `Worksheet` constructor: mirrors the size onto the axis. */
export function _defaultsProxy(
  sheet: Worksheet,
  target: Worksheet['dimensions'],
): Worksheet['dimensions'] {
  // TASK 134 (battery 3 `defaults`): the trial's `defaults` is a plain writable bag — a string
  // like `defaults.font = '18px Arial'` is accepted (it does not throw), and reading an unset
  // member answers undefined. Only the numeric *dimension* keys drive the layout.
  const DIMENSIONS = new Set([
    'rowHeight',
    'colWidth',
    'colHeaderRowHeight',
    'rowHeaderColumnWidth',
  ]);
  return new Proxy(target, {
    set: (t, key, value) => {
      if (typeof key !== 'string') return Reflect.set(t, key, value);
      if (
        DIMENSIONS.has(key) &&
        (typeof value !== 'number' || !Number.isFinite(value) || value < 0)
      )
        throw new RangeError('Invalid default dimension');
      Reflect.set(t, key, value);
      let axis: Worksheet['rows'] | undefined;
      switch (key) {
        case 'rowHeight':
          axis = sheet.rows;
          break;
        case 'colWidth':
          axis = sheet.cols;
          break;
        case 'colHeaderRowHeight':
          axis = sheet.headerRows;
          break;
        case 'rowHeaderColumnWidth':
          axis = sheet.headerCols;
          break;
      }
      if (axis) {
        axis.defaultSize = value;
        sheet.invalidateLayout();
      }
      return true;
    },
  });
}

/** Default `settings` record for a fresh `Worksheet`. */
export function _defaultSheetSettings(): JsonRecord {
  return {
    visible: 1,
    zoomFactor: 1,
    frozenRowCount: 0,
    frozenColCount: 0,
    frozenTrailingRowCount: 0,
    frozenTrailingColCount: 0,
    showRowOutline: true,
    showColumnOutline: true,
    topCellIndex: 0,
    leftCellIndex: 0,
  };
}
