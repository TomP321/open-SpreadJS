import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  panelMoveItem,
  panelMoveItemTo,
  panelRemoveItem,
} from './panel-item.ts';
import { CommandNames } from '../names-generated.ts';

export function executePivotPanelItem(
  d: Designer,
  name: string,
): boolean | undefined {
  switch (name) {
    case 'pivotItemMoveUp':
      return panelMoveItem(d, 'up');
    case 'pivotItemMoveDown':
      return panelMoveItem(d, 'down');
    case 'pivotItemMoveBeginning':
      return panelMoveItem(d, 'beginning');
    case 'pivotItemMoveEnd':
      return panelMoveItem(d, 'end');
    case 'pivotItemToFilter':
      return panelMoveItemTo(d, 0);
    case 'pivotItemToRows':
      return panelMoveItemTo(d, 1);
    case 'pivotItemToColumns':
      return panelMoveItemTo(d, 2);
    case 'pivotItemToValues':
      return panelMoveItemTo(d, 3);
    case 'pivotItemRemove':
      return panelRemoveItem(d);
    case 'pivotItemFieldSettings': {
      const field = d._pivotItemMenu?.fieldName ?? '';
      if (field) d.showPivotFieldSettings(field);
      return true;
    }
    case 'pivotItemValueSettings': {
      const field = d._pivotItemMenu?.fieldName ?? '';
      if (field) d.showValueFieldSettings(field);
      return true;
    }
    case CommandNames.PivotTableActiveField:
      return true; // ribbon text editors: committed through their own control path
    default:
      return undefined;
  }
}
