import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import type { ContextItem, ContextSubItem } from './types.ts';
import { cm } from './labels.ts';

export function sortItem(
  d: Designer,
  sheet: Worksheet,
  customDisabled = false,
): ContextItem {
  const submenu: ContextSubItem[] = [
    {
      id: 'sortAZ',
      label: cm('sortAToZ'),
      menuName: 'contextMenuSortAscend',
      icon: 'ribbon-button-sortAZ',
      action: () => d.executeBuiltin('sortAZData'),
    },
    {
      id: 'sortZA',
      label: cm('sortZToA'),
      menuName: 'contextMenuSortDescend',
      icon: 'ribbon-button-sortZA',
      action: () => d.executeBuiltin('sortZAData'),
    },
    {
      id: 'customSort',
      label: cm('customSort'),
      menuName: 'customSort',
      icon: 'ribbon-button-sort',
      action: () => d.showSort(),
      disabled: customDisabled,
    },
  ];
  void sheet;
  return { id: 'sort', label: cm('sort'), menuName: 'sort', submenu };
}
