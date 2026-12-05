import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import type { ContextItem, ContextMenuState, ContextAction } from './types.ts';
import { cm } from './labels.ts';

function hyperlinkWindowTarget(target: unknown): string {
  switch (target) {
    case 1:
      return '_self';
    case 2:
      return '_parent';
    case 3:
      return '_top';
    default:
      return '_blank';
  }
}

export function appendHyperlinkItems(
  d: Designer,
  sheet: Worksheet,
  menu: ContextMenuState,
  items: ContextItem[],
  run: ContextAction,
): void {
  const linkedCell = sheet.getHyperlink(menu.row, menu.col);
  if (linkedCell?.url) {
    /* TASK 157 item 6 (`.probe/t157/k46-link-comment.mjs`, 19.2.5 trial, real right-click on a
     * cell that carries a hyperlink): the trial replaces the "Link..." row with
     * "Edit Hyperlink...", "Open Hyperlink" and "Remove Hyperlink" at the same place, in that
     * order. "Remove Hyperlink" is undoable and records `Designer.removeHyperlink`. */
    items.push(
      {
        id: 'editHyperlink',
        label: cm('editHyperlink') + '...',
        menuName: 'editHyperlink',
        icon: 'context-link',
        action: run(() => d.showHyperlink()),
      },
      {
        id: 'openHyperlink',
        label: cm('openHyperlink'),
        menuName: 'openHyperlink',
        action: () => {
          const windowTarget = hyperlinkWindowTarget(linkedCell.target);
          window.open(String(linkedCell.url), windowTarget);
        },
      },
      {
        id: 'removeHyperlink',
        label: cm('removeHyperlink'),
        menuName: 'removeHyperlink',
        icon: 'context-link',
        action: () =>
          d.runUndoable('removeHyperlink', { row: menu.row, col: menu.col }),
      },
    );
  } else {
    items.push({
      id: 'link',
      label: cm('link'),
      menuName: 'link',
      icon: 'context-link',
      action: run(() => d.showHyperlink()),
    });
  }
}
