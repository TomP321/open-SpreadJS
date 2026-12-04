import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import type { ContextItem, ContextMenuState, ContextAction } from './types.ts';
import { cm } from './labels.ts';

export function appendHyperlinkItems(d: Designer, sheet: Worksheet, menu: ContextMenuState, items: ContextItem[], run: ContextAction): void {
  const linkedCell = sheet.getHyperlink(menu.row, menu.col) as { url?: string; target?: number } | null;
  if (linkedCell?.url) {
    /* TASK 157 item 6 (`.probe/t157/k46-link-comment.mjs`, 19.2.5 trial, real right-click on a
     * cell that carries a hyperlink): the trial replaces the "Link..." row with
     * "Edit Hyperlink...", "Open Hyperlink" and "Remove Hyperlink" at the same place, in that
     * order. "Remove Hyperlink" is undoable and records `Designer.removeHyperlink`. */
    items.push(
      { id: 'editHyperlink', label: cm('editHyperlink') + '...', menuName: 'editHyperlink', icon: 'context-link', action: run(() => d.showHyperlink()) },
      {
        id: 'openHyperlink', label: cm('openHyperlink'), menuName: 'openHyperlink',
        action: () => {
          const name = linkedCell.target === 1 ? '_self' : linkedCell.target === 2 ? '_parent' : linkedCell.target === 3 ? '_top' : '_blank';
          window.open(String(linkedCell.url), name);
        },
      },
      { id: 'removeHyperlink', label: cm('removeHyperlink'), menuName: 'removeHyperlink', icon: 'context-link', action: () => d.runUndoable('removeHyperlink', { row: menu.row, col: menu.col }) },
    );
  } else {
    items.push({ id: 'link', label: cm('link'), menuName: 'link', icon: 'context-link', action: run(() => d.showHyperlink()) });
  }
}
