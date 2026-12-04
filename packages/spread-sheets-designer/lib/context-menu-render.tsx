import { Badge, type MenuProps, type GlobalToken } from 'antd';
import type { ReactNode } from 'react';
import { DesignerIcon } from './icons.tsx';
import type { ContextMenuEntry } from './context-menu-model.ts';

type MenuItems = NonNullable<MenuProps['items']>;
type MenuItem = MenuItems[number];

function entryIcon(entry: ContextMenuEntry, token: GlobalToken): ReactNode {
  if (entry.color) return <Badge color={entry.color} />;
  if (entry.icon) return <DesignerIcon className={entry.icon} size={token.fontSizeLG} />;
  return undefined;
}

export function contextAntItems(
  entries: ContextMenuEntry[],
  translate: (text: string) => string,
  onHighlight: (key: string) => void,
  onRun: (entry: ContextMenuEntry, nested: boolean) => void,
  onOpen: (key: string) => void,
  token: GlobalToken,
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
      item = { type: 'group', key: entry.key, label, children: contextAntItems(entry.children ?? [], translate, onHighlight, onRun, onOpen, token, false) };
    } else if (entry.children) {
      item = {
        key: entry.key, label, icon: entryIcon(entry, token), disabled: entry.disabled,
        children: contextAntItems(entry.children, translate, onHighlight, onRun, onOpen, token, !['contextMenu.tabColor', 'contextMenu.tabPosition'].includes(entry.key)),
        popupClassName: 'os-context-flyout',
        onTitleMouseEnter: () => onHighlight(entry.key),
        onTitleClick: () => onOpen(entry.key),
      };
    } else {
      item = {
        key: entry.key, label, icon: entryIcon(entry, token), extra: entry.shortcut,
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
