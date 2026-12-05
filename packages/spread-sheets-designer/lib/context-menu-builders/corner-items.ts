import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import type { ContextItem, ClipboardMode, ClipboardHead } from './types.ts';
import { cm, res } from './labels.ts';
import { tableAt, tableItem } from './table-items.ts';
import { sortItem } from './sort-item.ts';
import { hasHyperlinkInRange } from './range-queries.ts';

export function cornerItems(
  d: Designer,
  sheet: Worksheet,
  clip: ClipboardMode,
  clipboardHead: ClipboardHead,
): ContextItem[] {
  const items: ContextItem[] = clipboardHead(clip !== 'none');
  items.push(
    {
      id: 'clear',
      label: cm('clearContents'),
      menuName: 'gc.spread.contextMenu.clearContents',
      action: () => d.executeBuiltin('clearContent'),
    },
    {
      id: 'filter',
      label: cm('filter'),
      menuName: 'gc.spread.contextMenu.filter',
      action: () => d.executeBuiltin('setFilterData'),
    },
    sortItem(d, sheet, true),
  );
  const cornerTable = sheet.tables.all()[0];
  if (cornerTable) {
    // With a table on the sheet the trial swaps "Transform Cells..." for a Table submenu
    // placed before Format Cells (.probe/t51/out/official/m2-corner.png).
    items.push(tableItem(d, sheet, tableAt(sheet, 0, 0)?.table ?? cornerTable));
    items.push({
      id: 'format',
      label: res(d, 'formatCells', 'Format Cells...'),
      menuName: 'formatCells',
      icon: 'context-format-cells',
      action: () => d.showFormatCells(),
    });
  } else {
    items.push(
      {
        id: 'format',
        label: res(d, 'formatCells', 'Format Cells...'),
        menuName: 'formatCells',
        icon: 'context-format-cells',
        action: () => d.showFormatCells(),
      },
      {
        id: 'transform',
        label: cm('transformCells'),
        menuName: 'transformCells',
        icon: 'context-transform-cells',
        action: () => d.showTransformCells(),
      },
    );
  }
  if (hasHyperlinkInRange(sheet))
    items.push({
      id: 'removeHyperlinks',
      label: cm('removeHyperlinks'),
      menuName: 'removeHyperlinks',
      action: () => d.runUndoable('removeHyperlinks', {}),
    });
  items.push(
    {
      id: 'defineName',
      label: cm('defineName'),
      menuName: 'defineName',
      action: () => d.showNewName(),
    },
    {
      id: 'tag',
      label: cm('tag'),
      menuName: 'cellTag',
      action: () => d.showCornerTag(),
    },
  );
  return items;
}
