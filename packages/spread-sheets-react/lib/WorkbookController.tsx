import { GC } from '@mescius/spread-sheets';
import type { SpreadSheetsProp, WorksheetProp } from './props.ts';
import { Worksheet } from './components/Worksheet.tsx';
import { markerChildren } from './utils/markerChildren.ts';
import { applyWorksheet } from './utils/applyWorksheet.ts';
import { unsupported, type RecordValue } from './utils/runtime.ts';

const hostProps = new Set(['children', 'hostStyle', 'hostClass', 'className', 'workbookInitialized']);
const eventNames = new Map(Object.keys(GC.Spread.Sheets.Events).map(name => [name[0].toLowerCase() + name.slice(1), name]));
eventNames.set('editEnd', 'EditEnded'); eventNames.set('userZooming', 'ViewZooming');

export class WorkbookController {
  private props: SpreadSheetsProp = {};
  private workbook?: GC.Spread.Sheets.Workbook;
  private bindings = new Map<string, (...args: never[]) => unknown>();
  private optionDefaults: RecordValue = {};
  private sheetDefaults = new WeakMap<GC.Spread.Sheets.Worksheet, RecordValue>();

  mount(host: HTMLDivElement, props: SpreadSheetsProp): GC.Spread.Sheets.Workbook {
    this.props = props;
    const sheets = markerChildren<WorksheetProp>(this.props.children, Worksheet, 'SpreadSheets.children');
    const workbook = new GC.Spread.Sheets.Workbook(host, { sheetCount: sheets.length || 1 });
    this.workbook = workbook;
    this.optionDefaults = { ...workbook.options };
    try {
      this.applyWorkbook({});
      sheets.forEach((child, index) => applyWorksheet(workbook.getSheet(index), child.props, {}, this.sheetDefaults));
      this.props.workbookInitialized?.(workbook);
    } catch (error) { this.destroy(); throw error; }
    return workbook;
  }
  get mounted(): boolean { return this.workbook !== undefined; }
  private applyWorkbook(previous: SpreadSheetsProp): void {
    const wb = this.workbook!;
    for (const key of new Set([...Object.keys(previous), ...Object.keys(this.props)])) {
      if (hostProps.has(key)) continue;
      const value = (this.props as RecordValue)[key], old = (previous as RecordValue)[key];
      if (Object.is(value, old)) continue;
      const event = eventNames.get(key);
      if (event) {
        const binding = this.bindings.get(key);
        if (binding) wb.unbind(`${event}.react-${key}`, binding);
        this.bindings.delete(key);
        if (typeof value === 'function') {
          const handler = value as (...args: never[]) => unknown;
          wb.bind(`${event}.react-${key}`, handler); this.bindings.set(key, handler);
        }
      } else if (key === 'name') (wb as unknown as RecordValue).name = value ?? '';
      else if (key in wb.options) (wb.options as unknown as RecordValue)[key] = value ?? this.optionDefaults[key];
      else unsupported(`SpreadSheets.${key}`);
    }
    wb.refresh();
  }
  update(props: SpreadSheetsProp): void {
    if (!this.workbook) return;
    const previous = this.props;
    this.props = props;
    const wb = this.workbook;
    const before = markerChildren<WorksheetProp>(previous.children, Worksheet, 'SpreadSheets.children');
    const after = markerChildren<WorksheetProp>(this.props.children, Worksheet, 'SpreadSheets.children');
    wb.suspendPaint();
    try {
      this.applyWorkbook(previous);
      const existing = new Map(before.map((child, index) => [String(child.key ?? index), { sheet: wb.getSheet(index), props: child.props }]));
      after.forEach((child, index) => {
        const prior = existing.get(String(child.key ?? index));
        let sheet = prior?.sheet ?? (!before.length && !index ? wb.getSheet(0) : undefined);
        if (!sheet) { wb.addSheet(wb.getSheetCount()); sheet = wb.getSheet(wb.getSheetCount() - 1); }
        if (wb.sheets.indexOf(sheet) !== index) wb.changeSheetIndex(sheet.name(), index);
        applyWorksheet(sheet, child.props, prior?.props ?? {}, this.sheetDefaults);
      });
      wb.setSheetCount(after.length || 1);
    } finally { wb.resumePaint(); }
  }
  destroy(): void { this.workbook?.destroy(); this.workbook = undefined; this.bindings.clear(); }
}
