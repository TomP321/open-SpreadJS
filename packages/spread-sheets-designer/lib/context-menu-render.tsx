import { Badge, type MenuProps } from 'antd';
import type { ReactNode } from 'react';
import { DesignerIcon } from './icons.tsx';
import type { ContextMenuEntry } from './context-menu-model.ts';

type MenuItems = NonNullable<MenuProps['items']>;
type MenuItem = MenuItems[number];

function entryIcon(entry: ContextMenuEntry): ReactNode {
  if (entry.color) return <Badge color={entry.color} />;
  if (entry.icon) return <DesignerIcon className={entry.icon} size={16} />;
  return undefined;
}

export function contextAntItems(
  entries: ContextMenuEntry[],
  translate: (text: string) => string,
  onHighlight: (key: string) => void,
  onRun: (entry: ContextMenuEntry, nested: boolean) => void,
  onOpen: (key: string) => void,
  nested = false,
): MenuItems {
  const result: MenuItems = [];
  const groups = new Map<string, MenuItems>();
  for (const entry of entries) {
    const label = translate(entry.label);
    let item: MenuItem;
    if (entry.separator) {
      item = { type: 'divider', key: entry.key };
    } else if (entry.pasteGroup) {
      item = { type: 'group', key: entry.key, label, children: contextAntItems(entry.children ?? [], translate, onHighlight, onRun, onOpen, false) };
    } else if (entry.children) {
      item = {
        key: entry.key, label, icon: entryIcon(entry), disabled: entry.disabled,
        children: contextAntItems(entry.children, translate, onHighlight, onRun, onOpen, !['contextMenu.tabColor', 'contextMenu.tabPosition'].includes(entry.key)),
        popupClassName: 'os-context-flyout',
        onTitleMouseEnter: () => onHighlight(entry.key),
        onTitleClick: () => onOpen(entry.key),
      };
    } else {
      item = {
        key: entry.key, label, icon: entryIcon(entry), extra: entry.shortcut,
        disabled: entry.disabled, 'data-command': entry.key,
        ...{ 'aria-label': label },
        onMouseEnter: () => onHighlight(entry.key),
        onClick: () => onRun(entry, nested),
      };
    }
    if (!entry.group) {
      result.push(item);
      continue;
    }
    let children = groups.get(entry.group);
    if (!children) {
      children = [];
      groups.set(entry.group, children);
      result.push({ type: 'group', key: entry.group, label: translate(entry.group), children });
    }
    children.push(item);
  }
  return result;
}
