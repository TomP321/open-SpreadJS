import type { Worksheet } from '../core-internals.ts';
import { internals } from '../core-internals.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { cm } from './labels.ts';
import type { ContextItem, ContextSubItem } from './types.ts';

export function sortItem(d: Designer, sheet: Worksheet, customDisabled = false): ContextItem {
  const submenu: ContextSubItem[] = [
    { id: 'sortAZ', label: cm('sortAToZ'), menuName: 'contextMenuSortAscend', icon: 'ribbon-button-sortAZ', action: () => d.executeBuiltin('sortAZData') },
    { id: 'sortZA', label: cm('sortZToA'), menuName: 'contextMenuSortDescend', icon: 'ribbon-button-sortZA', action: () => d.executeBuiltin('sortZAData') },
    { id: 'customSort', label: cm('customSort'), menuName: 'customSort', icon: 'ribbon-button-sort', action: () => d.showSort(), disabled: customDisabled },
  ];
  void sheet;
  return { id: 'sort', label: cm('sort'), menuName: 'sort', submenu };
}

/** True when any cell of the used range carries a hyperlink (drives Remove Hyperlinks visibility). */
export function hasHyperlinkInRange(sheet: Worksheet): boolean {
  const used = internals(sheet)._usedRange?.() ?? { row: 0, col: 0 };
  for (let r = 0; r <= used.row; r++) for (let c = 0; c <= used.col; c++) if (sheet.getHyperlink(r, c)) return true;
  return false;
}
