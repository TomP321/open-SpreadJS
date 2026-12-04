import React, { useEffect, useRef } from 'react';
import { theme } from 'antd';
import { useDesigner } from './store.ts';
import { internals, shapesOf, type DesignerShape } from './core-internals.ts';
import { hostElementsOf, type HostableObject } from './app-helpers.ts';

/* Sheet + status --------------------------------------------------------- */

/** TASK 147 (battery menus.tabStripEmpty): a right-click below the grid opens the tab menu ONLY
 * when it lands on a sheet tab — empty strip, nav buttons and scrollbar get no menu. Exported for tests. */
export function tabStripMenuTarget(workbook: unknown, x: number, y: number): number | null {
  const info = (workbook as { hitTest?: (x: number, y: number) => { tabStripHitInfo?: { sheetTab?: { sheetIndex?: number } } } }).hitTest?.(x, y);
  const idx = info?.tabStripHitInfo?.sheetTab?.sheetIndex;
  return typeof idx === 'number' && idx >= 0 ? idx : null;
}

export function SheetArea(): React.ReactElement {
  const d = useDesigner();
  const { token } = theme.useToken();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    if (d.sheetHost.parentElement !== target) target.appendChild(d.sheetHost);
  }, [d]);
  const onContextMenu = (event: React.MouseEvent): void => {
    if (!d.getWorkbook().options.allowContextMenu) return;
    // TASK 138 (`f-shift-f10`/`f-ctx-key`, Windows): Chrome turns Shift+F10 and the Menu key into a
    // `contextmenu` DOM event with NO mouse state (button -1, buttons 0). The trial opens no grid
    // menu for those (measured on `?side=official&platform=win`), so only real right-clicks pass.
    if ((event as unknown as { button: number }).button !== 2 && (event.nativeEvent as MouseEvent).buttons === 0) return;
    // Right-click directly on a shape/picture opens the object menu (like the trial).
    const target = event.target as HTMLElement;
    const objectElement = target.closest('.opensheets-floating-object');
    if (objectElement) {
      const sheet = d.getWorkbook().getActiveSheet();
      const all: HostableObject[] = [...sheet.floatingObjects.all(), ...sheet.pictures.all(), ...shapesOf(sheet).all(), ...sheet.charts.all()];
      const item = all.find(obj => hostElementsOf(obj).includes(objectElement as HTMLElement));
      if (item) {
        event.preventDefault();
        const chartItems = sheet.charts.all();
        d.contextMenu = { x: event.clientX, y: event.clientY, kind: chartItems.includes(item as never) ? 'chart' : 'shape', row: 0, col: 0, objectName: String(item.name()) };
        d.openMenu = null;
        d.invalidate();
        return;
      }
    }
    event.preventDefault();
    const host = d.sheetHost.getBoundingClientRect();
    const x = event.clientX - host.left;
    const y = event.clientY - host.top;
    const sheet = d.getWorkbook().getActiveSheet();
    const view = internals(sheet)._view?.();
    let kind: 'cell' | 'row' | 'col' | 'corner' | 'tab' = 'cell';
    let row = sheet.getActiveRowIndex();
    let col = sheet.getActiveColumnIndex();
    let tabIndex: number | undefined;
    if (view && typeof view.hitTest === 'function') {
      // TASK 147 (official battery q7): a right-click BELOW the grid opens the tab menu ONLY on a
      // sheet tab — the empty strip area, the nav buttons and the scrollbar get no menu at all.
      if (y >= (view.viewHeight as number)) {
        const idx = tabStripMenuTarget(d.getWorkbook(), x, y);
        if (idx === null) return;
        kind = 'tab';
        tabIndex = idx;
      } else {
        const hit = view.hitTest(x, y);
        if (hit) {
          row = hit.row;
          col = hit.col;
          if (row < 0 && col < 0) kind = 'corner';
          else if (row < 0) kind = 'col';
          else if (col < 0) kind = 'row';
        }
      }
    } else if (y >= (view?.viewHeight ?? 0)) {
      return;
    }
    // TASK 110: the clicked tab (not necessarily the active one) targets every tab-menu action
    // (Insert lands BEFORE that tab, Hide/Rename/Delete act on it — measured on the official).
    // Only re-anchor to the single right-clicked row/column/cell when the hit is NOT already inside
    // the current selection. Right-clicking a header/cell inside a multi-row / multi-column /
    // multi-cell selection must keep the whole selection so Insert/Delete/Hide/Copy act on all of
    // it (the official keeps the block — collapsing it acted on one row/column/cell; TASK 106).
    const R = sheet.getRowCount(), C = sheet.getColumnCount();
    const selections = sheet.getSelections();
    if (kind === 'cell' && row >= 0 && col >= 0) {
      if (!selections.some((r) => r.contains(row, col))) { sheet.setActiveCell(row, col); sheet.setSelection(row, col, 1, 1); }
    }
    else if (kind === 'row' && row >= 0) {
      if (!selections.some((r) => r.col < 0 && (r.row < 0 || (r.row <= row && row < r.row + (r.rowCount < 0 ? R : r.rowCount))))) sheet.setSelection(row, -1, 1, -1);
    }
    else if (kind === 'col' && col >= 0) {
      if (!selections.some((r) => r.row < 0 && (r.col < 0 || (r.col <= col && col < r.col + (r.colCount < 0 ? C : r.colCount))))) sheet.setSelection(-1, col, -1, 1);
    }
    d.contextMenu = { x: event.clientX, y: event.clientY, kind, row, col, tabIndex };
    d.openMenu = null;
    d.invalidate();
  };
  const onDoubleClick = (event: React.MouseEvent): void => {
    // Double-click on a shape opens the inline text editor, as in the trial.
    const objectElement = (event.target as HTMLElement).closest('.opensheets-floating-object');
    if (!objectElement) return;
    const sheet = d.getWorkbook().getActiveSheet();
    const all: HostableObject[] = [...sheet.floatingObjects.all(), ...sheet.pictures.all(), ...shapesOf(sheet).all()];
    const item = all.find(obj => obj.getHost().includes(objectElement as HTMLElement));
    if (item && (item.typeName === '0' || shapesOf(sheet).all().includes(item as DesignerShape))) {
      all.forEach(obj => obj.isSelected(obj === item));
      d._formatShapePanel = String(item.name());
      d.invalidate();
    }
  };
  return <div className="gc-designer-sheet-area" style={{ background: token.colorBgContainer }} ref={ref} onContextMenu={onContextMenu} onDoubleClick={onDoubleClick} />;
}
