import type { JsonRecord } from '../serialization.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function hitTestWorkbook(
  this: Workbook,
  x: number,
  y: number,
): JsonRecord {
  const state = workbookState(this);
  const result: JsonRecord = { x, y };
  const view = state.renderer;
  if (!view || typeof document === 'undefined') return result;
  const hostRect = (state.host ?? view.root).getBoundingClientRect();
  const clientX = hostRect.left + x,
    clientY = hostRect.top + y;
  const sheet = this.getActiveSheet();
  if (sheet) {
    const objects = [
      ...sheet.floatingObjects.all(),
      ...sheet.pictures.all(),
      ...sheet.shapes.all(),
      ...sheet.charts.all(),
    ];
    for (const object of objects) {
      let hit = false;
      let elements: Iterable<HTMLElement> | null = null;
      try {
        elements = object.getHost();
      } catch {
        // The v17+ charts plugin removes getHost() (throws by design, like the official package).
        // Fall back to the object's model rectangle (canvas-origin px), which is what the host element
        // would have reported; the trial's hitTest likewise keeps working with charts on the sheet.
        elements = null;
      }
      if (elements) {
        for (const element of elements) {
          const rect = element.getBoundingClientRect();
          if (
            rect.width &&
            rect.height &&
            clientX >= rect.left &&
            clientX < rect.right &&
            clientY >= rect.top &&
            clientY < rect.bottom
          ) {
            result.floatingObjectHitInfo = {
              x: clientX - rect.left,
              y: clientY - rect.top,
              floatingObject: object,
            };
            result.shapeHitInfo = {
              x: clientX - rect.left,
              y: clientY - rect.top,
              shape: object,
            };
            hit = true;
            break;
          }
        }
        if (hit) return result;
        continue;
      }
      const overlay = view.overlay.getBoundingClientRect();
      // Optional geometry methods let plugin objects without a host provide a model rectangle.
      const left = overlay.left + Number(object.x?.() ?? NaN);
      const top = overlay.top + Number(object.y?.() ?? NaN);
      const right = left + Number(object.width?.() ?? 0);
      const bottom = top + Number(object.height?.() ?? 0);
      if (
        right > left &&
        bottom > top &&
        clientX >= left &&
        clientX < right &&
        clientY >= top &&
        clientY < bottom
      ) {
        result.floatingObjectHitInfo = {
          x: clientX - left,
          y: clientY - top,
          floatingObject: object,
        };
        result.shapeHitInfo = {
          x: clientX - left,
          y: clientY - top,
          shape: object,
        };
        return result;
      }
    }
  }
  const overlayRect = view.overlay.getBoundingClientRect();
  const hit = view.hitTest(
    clientX - overlayRect.left,
    clientY - overlayRect.top,
  );
  if (hit) {
    result.sheet = sheet;
    result.worksheetHitInfo = {
      x: clientX - overlayRect.left,
      y: clientY - overlayRect.top,
      row: hit.row,
      col: hit.col,
      rowViewportIndex: 0,
      colViewportIndex: 0,
      hitTestType: hit.sheetArea,
    };
    return result;
  }
  const tabRect = view.tabs.getBoundingClientRect();
  if (
    clientX >= tabRect.left &&
    clientX < tabRect.right &&
    clientY >= tabRect.top &&
    clientY < tabRect.bottom
  ) {
    const along = view.tabVertical
      ? clientY - tabRect.top
      : clientX - tabRect.left;
    const across = view.tabVertical
      ? clientX - tabRect.left
      : clientY - tabRect.top;
    for (let i = view.tabHits.length - 1; i >= 0; i--) {
      const tab = view.tabHits[i];
      if (along < tab.x || along >= tab.x + tab.width) continue;
      if (tab.cross && (across < tab.cross[0] || across >= tab.cross[1]))
        continue;
      const x = clientX - tabRect.left,
        y = clientY - tabRect.top;
      // TASK 110 trial map: arrows report navButton 'prevArrow'/'nextArrow'/'prevButton'/'nextButton';
      // the all-sheets list and the '+' button report a sheetTab with virtual names 'allSheets' /
      // 'newSheet' at index -1; the strip end reports {resize}; empty strip space reports {blank}.
      if (tab.index >= 0) {
        const target = this.sheets[tab.index];
        result.tabStripHitInfo = {
          sheetTab: { sheetName: target?.name() ?? '', sheetIndex: tab.index },
          x,
          y,
        };
        return result;
      }
      switch (tab.index) {
        case -4:
        case -1:
          result.tabStripHitInfo = {
            sheetTab: {
              sheetName: tab.index === -4 ? 'allSheets' : 'newSheet',
              sheetIndex: -1,
            },
            x,
            y,
          };
          break;
        case -7:
          result.tabStripHitInfo = { resize: true, x, y };
          break;
        case -2:
          result.tabStripHitInfo = { navButton: 'prevArrow', x, y };
          break;
        case -3:
          result.tabStripHitInfo = { navButton: 'nextArrow', x, y };
          break;
        case -5:
          result.tabStripHitInfo = { navButton: 'prevButton', x, y };
          break;
        default:
          result.tabStripHitInfo = { navButton: 'nextButton', x, y };
      }
      return result;
    }
    result.tabStripHitInfo = {
      blank: true,
      x: clientX - tabRect.left,
      y: clientY - tabRect.top,
    };
    return result;
  }
  return result;
}
