import type { DesignerApi, ContextMenuState } from './designer-api.ts';
import {
  buildContextItems,
  applyMenuData,
  type ContextItem,
} from './context-menu-items.ts';
import { buildObjectMenu } from './context-menu-objects.ts';
import { buildTabMenu } from './context-menu-tabs.ts';
import { contextChoices } from './context-menu-choices.ts';

export interface ContextMenuEntry {
  key: string;
  label: string;
  shortcut?: string;
  icon?: string;
  color?: string;
  group?: string;
  disabled?: boolean;
  separator?: boolean;
  pasteGroup?: boolean;
  children?: ContextMenuEntry[];
  action?: () => void;
}

function sourceItems(d: DesignerApi, menu: ContextMenuState): ContextItem[] {
  switch (menu.kind) {
    case 'shape':
    case 'chart':
      return buildObjectMenu(d, menu);
    case 'tab':
      return buildTabMenu(d, menu);
    default:
      return applyMenuData(d, buildContextItems(d, menu));
  }
}

export function contextMenuEntries(
  d: DesignerApi,
  menu: ContextMenuState,
): ContextMenuEntry[] {
  return sourceItems(d, menu).map((item) => {
    const key = `contextMenu.${item.id}`;
    const choices = contextChoices(d, menu, item);
    const children = choices?.map((choice) => ({
      ...choice,
      key: `${key}.${choice.id ?? choice.label}`,
    }));
    if (item.pasteRow) {
      return {
        key,
        label: item.label,
        pasteGroup: true,
        children: item.pasteRow.map((choice) => ({
          key: `${key}.${choice.id}`,
          label: choice.title,
          icon: choice.icon,
          action: choice.action,
        })),
      };
    }
    return { ...item, key, children };
  });
}

export function enabledEntries(
  entries: ContextMenuEntry[],
): ContextMenuEntry[] {
  return entries.filter(
    (item) => !item.disabled && !item.separator && !item.pasteGroup,
  );
}
