import { TableSheet } from '../tablesheet/index.ts';
import { GanttSheet } from '../gantt/sheet/index.ts';
import { ReportSheet } from '../report/index.ts';
import type { Worksheet } from '../worksheet.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';
import { isTabSheet } from './tab-kind.ts';

export function insertSheetTab(
  this: Workbook,
  index: number,
  name: string,
  type: number,
): Worksheet {
  const state = workbookState(this);
  if (type !== 0 && type !== 1 && type !== 3)
    throw new Error(`NotImplemented: SheetType ${type}`);
  let sheet: Worksheet;
  switch (type) {
    case 3:
      sheet = new ReportSheet(name, state.dataManagerInstance);
      break;
    case 1:
      sheet = new GanttSheet(name);
      break;
    default:
      sheet = new TableSheet(name);
  }
  const tabs = state.tabSheets();
  const at =
    index >= 0 && index < tabs.length
      ? this.sheets.indexOf(tabs[index]!)
      : this.sheets.length;
  // The trial does not fire workbook events when a sheet tab is added.
  this.suspendEvent();
  try {
    this.addSheet(at, sheet);
  } finally {
    this.resumeEvent();
  }
  if (!isTabSheet(this.sheets[state.active]))
    state.active = this.sheets.indexOf(sheet);
  return sheet;
}

export function activateSheetTab(
  this: Workbook,
  indexOrName: number | string,
): void {
  const state = workbookState(this);
  const tabs = state.tabSheets();
  let tab: Worksheet | undefined;
  if (typeof indexOrName === 'number')
    tab =
      indexOrName >= 0 && indexOrName < tabs.length
        ? tabs[indexOrName]
        : undefined;
  else
    tab = tabs.find(
      (sheet) =>
        sheet.name().toLowerCase() === String(indexOrName).toLowerCase(),
    );
  if (!tab) return;
  const index = this.sheets.indexOf(tab);
  if (index === state.active) return;
  state.active = index;
  state.start = Math.min(state.start, Math.max(0, this.sheets.length - 1));
  this.invalidateLayout();
}

export function clearWorkbookSheetTabs(this: Workbook): void {
  const state = workbookState(this);
  const tabs = state.tabSheets();
  if (!tabs.length) return;
  const active = this.sheets[state.active];
  for (const tab of tabs) {
    const wasAttached = tab.getParent?.() === this;
    tab._attach();
    if (wasAttached) state.calc?.sheetRemoved(tab);
  }
  const removed = new Set<Worksheet>(tabs);
  const index = this.sheets.indexOf(active);
  this.sheets.splice(
    0,
    this.sheets.length,
    ...this.sheets.filter((sheet) => !removed.has(sheet)),
  );
  state.active =
    index >= 0 && index < this.sheets.length
      ? index
      : Math.min(state.active, this.sheets.length - 1);
  state.start = Math.min(state.start, Math.max(0, this.sheets.length - 1));
  this.invalidateLayout();
}

export function removeWorkbookSheetTab(
  this: Workbook,
  indexOrName: number | string,
): void {
  const state = workbookState(this);
  const tabs = state.tabSheets();
  let tab: Worksheet | undefined;
  if (typeof indexOrName === 'number')
    tab =
      indexOrName >= 0 && indexOrName < tabs.length
        ? tabs[indexOrName]
        : undefined;
  else
    tab = tabs.find(
      (sheet) =>
        sheet.name().toLowerCase() === String(indexOrName).toLowerCase(),
    );
  // The trial rejects both an unknown index and an unknown name the same way.
  if (!tab) throw new Error('Index is out of range!');
  this.removeSheet(this.sheets.indexOf(tab));
}
