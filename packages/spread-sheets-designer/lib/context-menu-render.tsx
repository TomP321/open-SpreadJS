import { type MenuProps, type GlobalToken } from 'antd';
import type { ReactNode } from 'react';
import { DesignerIcon } from './icons.tsx';
import type { ContextMenuEntry } from './context-menu-model.ts';

type MenuItems = NonNullable<MenuProps['items']>;
type MenuItem = MenuItems[number];

/** Reference icon box of a context-menu row: 16px, 24px for the Paste Options buttons. */
const CONTEXT_ICON = 16;
const PASTE_ICON = 24;

/**
 * Icon slot of a row. The slot is always present (empty without an icon) so every label starts at the
 * same x, and the icon sits in a wrapper because antd stamps its own class on the icon element, which
 * would replace the class that names our artwork.
 */
function entryIcon(
  entry: ContextMenuEntry,
  token: GlobalToken,
  size = Math.max(CONTEXT_ICON, token.fontSizeLG),
): ReactNode {
  if (entry.color)
    return (
      <span className="os-context-icon">
        <span
          className="os-context-swatch"
          style={{ background: entry.color }}
        />
      </span>
    );
  if (entry.icon)
    return (
      <span className="os-context-icon">
        <DesignerIcon className={entry.icon} size={size} />
      </span>
    );
  return <span className="os-context-icon" />;
}

/** The header of the Paste Options block: the clipboard glyph, then the bold label. */
function pasteHeader(label: string, token: GlobalToken): ReactNode {
  return (
    <span className="os-context-paste-head">
      {entryIcon({ key: 'head', label, icon: 'context-paste-options' }, token)}
      {label}
    </span>
  );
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
    // `data-label` keeps the caption reachable through the same hook as before the menu moved to the menu library.
    const caption = (
      <span className="ant-menu-title-content" data-label={label}>
        {label}
      </span>
    );
    let item: MenuItem;
    switch (true) {
      case !!entry.separator:
        item = { type: 'divider', key: entry.key };
        break;
      case !!entry.pasteGroup:
        item = {
          type: 'group',
          key: entry.key,
          label: pasteHeader(label, token),
          className: 'os-context-paste',
          children: (entry.children ?? []).map((button) => ({
            key: button.key,
            label: translate(button.label),
            icon: entryIcon(button, token, PASTE_ICON),
            title: translate(button.label),
            'data-command': button.key,
            'data-paste': button.key.split('.').at(-1),
            ...{ 'aria-label': translate(button.label) },
            onMouseEnter: () => onHighlight(button.key),
            onClick: () => onRun(button, false),
          })),
        };
        break;
      case !!entry.children:
        item = {
          key: entry.key,
          label: caption,
          icon: entryIcon(entry, token),
          disabled: entry.disabled,
          className: 'gc-designer-context-item',
          children: contextAntItems(
            entry.children,
            translate,
            onHighlight,
            onRun,
            onOpen,
            token,
            !['contextMenu.tabColor', 'contextMenu.tabPosition'].includes(
              entry.key,
            ),
          ),
          popupClassName:
            entry.key === 'contextMenu.tabColor'
              ? 'os-context-flyout os-context-palette gc-designer-context-submenu'
              : 'os-context-flyout gc-designer-context-submenu',
          popupOffset: [1, -1],
          onTitleMouseEnter: () => onHighlight(entry.key),
          onTitleClick: () => onOpen(entry.key),
        };
        break;
      default:
        item = {
          key: entry.key,
          label: caption,
          icon: entryIcon(entry, token),
          extra: entry.shortcut,
          className: 'gc-designer-context-item',
          disabled: entry.disabled,
          'data-command': entry.key,
          ...{ 'aria-label': label },
          onMouseEnter: () => onHighlight(entry.key),
          onClick: () => onRun(entry, nested),
        };
        break;
    }
    if (!entry.group) {
      result.push(item);
      continue;
    }
    let children = groups.get(entry.group);
    if (!children) {
      children = [];
      groups.set(entry.group, children);
      result.push({
        type: 'group',
        key: entry.group,
        label: translate(entry.group),
        children,
        className: 'os-context-swatches',
      });
    }
    children.push(item);
  }
  return result;
}
