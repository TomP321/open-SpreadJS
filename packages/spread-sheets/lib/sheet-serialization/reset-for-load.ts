import type { Worksheet } from '../worksheet.ts';
import { type JsonRecord } from '../serialization.ts';
import { object, mergeOptions } from '../serialization.ts';
import { autoMergeInfosFromJSON } from '../auto-merge.ts';
import { AxisLayout } from '../structures.ts';
import { clone } from '../primitives.ts';
import worksheetDefaults from '../worksheet-defaults.json';
import { isRealPasswordVerifier } from '../protection.ts';

export function resetForLoad(sheet: Worksheet, json: JsonRecord): void {
    sheet._ioThemeColors = undefined;
    sheet._printInfo = undefined;
    sheet._printInfoJSON = json.printInfo ? { ...(json.printInfo as Record<string, unknown>) } : undefined;
    autoMergeInfosFromJSON(sheet, json.autoMergeRangeInfos);
    const background = json.backgroundImage;
    sheet._backgroundImage =
      background && typeof background === 'object'
        ? {
          src: (background as Record<string, unknown>).src ? String((background as Record<string, unknown>).src) : null,
          layout: (background as Record<string, unknown>).layout === 'repeat' ? 'repeat' : (background as Record<string, unknown>).layout === 'none' ? 'none' : undefined,
          paintOrder: (background as Record<string, unknown>).paintOrder === 'over-content' ? 'over-content' : (background as Record<string, unknown>).paintOrder === 'normal' ? 'normal' : undefined,
        }
        : { src: typeof background === 'string' && background ? background : null };
    sheet.areas.clear();
    sheet.viewCellStore = undefined;
    sheet.viewAreaCache = undefined;
    sheet.namedStyles.clear();
    sheet.names.clear();
    sheet.comments.clear();
    sheet.threadedComments.clear();
    sheet.dirty.clear();
    sheet.calcQueue.clear();
    sheet.metadata.clear();
    sheet.sheetName = String(json.name ?? sheet.sheetName);
    sheet.rows = new AxisLayout(Number(json.rowCount ?? 200), 20);
    sheet.cols = new AxisLayout(Number(json.columnCount ?? 20), 62);
    sheet.headerRows = new AxisLayout(Number(json.colHeaderRowCount ?? 1), 20);
    sheet.headerCols = new AxisLayout(Number(json.rowHeaderColCount ?? 1), 40);
    Object.assign(sheet.dimensions, {
      rowHeight: 20,
      colWidth: 62,
      colHeaderRowHeight: 20,
      rowHeaderColWidth: 40,
    });
    for (const [key, value] of Object.entries(object(json.defaults))) {
      // TASK 146 (defaultRowHeight battery): the boolean marker rides along for a faithful re-serialisation.
      if (key === '_isExcelDefaultColumnWidth' && typeof value === 'boolean') (sheet as { _isExcelDefaultColumnWidth?: boolean })._isExcelDefaultColumnWidth = value;
      else if (key in sheet.dimensions && typeof value === 'number') Reflect.set(sheet.defaults, key, value);
    }
    sheet.activeRow = Number(json.activeRow ?? 0);
    sheet.activeCol = Number(json.activeCol ?? 0);
    if (json.sortState) sheet.sortStateValue = { ...(json.sortState as Record<string, unknown>) } as never;
    sheet.settings = {
      visible: 1,
      zoomFactor: 1,
      frozenRowCount: 0,
      frozenColCount: 0,
      frozenTrailingRowCount: 0,
      frozenTrailingColCount: 0,
      frozenTrailingRowStickToEdge: true,
      frozenTrailingColumnStickToEdge: true,
      showRowOutline: true,
      showColumnOutline: true,
      leftCellIndex: 0,
      topCellIndex: 0,
    };
    for (const key of [...Object.keys(sheet.settings), 'theme'])
      if (json[key] !== undefined) sheet.settings[key] = json[key];
    if (!sheet.parent && json.isSelected !== undefined) sheet.settings.isSelected = json.isSelected;
    for (const key of Object.keys(sheet.options)) delete sheet.options[key];
    Object.assign(sheet.options, clone(worksheetDefaults));
    for (const key of [
      ...Object.keys(worksheetDefaults),
      'sheetTabColor',
      'selectionBackColor',
      'selectionBorderColor',
    ])
      if (json[key] !== undefined) mergeOptions(sheet.options, { [key]: json[key] });
    /* Trial (TASK 75 sweep): the serialized flag corresponds to the sheet OPTION; load
     * it AFTER the options rebuild above (the round-2 placement was wiped by the reset). */
    if (json.printLineVisible === true) sheet.options.printLineVisible = true;
    const storedProtection = sheet.options.protectionOptions as JsonRecord | undefined;
    if (storedProtection && (storedProtection.hashValue !== undefined || storedProtection.saltValue !== undefined || storedProtection.algorithmName !== undefined)) {
      const verifier: JsonRecord = {};
      for (const key of ['algorithmName', 'hashValue', 'saltValue', 'spinCount'])
        if (storedProtection[key] !== undefined) verifier[key] = storedProtection[key];
      for (const key of ['algorithmName', 'hashValue', 'saltValue', 'spinCount']) delete storedProtection[key];
      sheet._passwordVerifier = verifier;
    }
    sheet._passwordRequired = !!sheet.options.isProtected
      && isRealPasswordVerifier(sheet._passwordVerifier ?? storedProtection);
}
