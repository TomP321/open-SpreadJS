import { type MenuProps, type GlobalToken } from 'antd';
import type { MouseEvent, KeyboardEvent } from 'react';
import { DesignerIcon } from '../../icons.tsx';
import {
  hasFlyout,
  type RibbonMenuCommand,
  type RibbonMenuEntry,
} from './ribbon-menu-model.ts';
import { RIBBON_ICON, RIBBON_ICON_LARGE } from '../shell/icon-sizes.ts';

type MenuEvent = MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>;

interface RibbonMenuItemHandlers {
  onHover: (entry: RibbonMenuCommand, event: MenuEvent) => void;
  onActivate: (entry: RibbonMenuCommand, event: MenuEvent) => void;
}

/** Row variants: large (24px icon), plain (no icon column at all) and the icon-less tail row of a large flyout. */
function rowClass(
  large: boolean,
  plain: boolean,
  tail: boolean,
): string | undefined {
  if (large)
    return 'os-ribbon-menu-large gc-designer-ribbon-list-item-container';
  if (plain)
    return 'os-ribbon-menu-plain gc-designer-ribbon-list-item-container';
  return tail
    ? 'os-ribbon-menu-tail gc-designer-ribbon-list-item-container'
    : 'gc-designer-ribbon-list-item-container';
}

export function ribbonMenuItems(
  entries: RibbonMenuEntry[],
  textOnly: boolean,
  openKey: string | undefined,
  token: GlobalToken,
  handlers: RibbonMenuItemHandlers,
  largeIcons = false,
): NonNullable<MenuProps['items']> {
  return entries.map((entry) => {
    if (entry.kind === 'divider') return { type: 'divider', key: entry.key };
    if (entry.kind === 'heading')
      return {
        type: 'group',
        key: entry.key,
        label: entry.title,
        children: [],
      };
    // Flyouts of the large rows (Highlight Cells Rules, ...) show their iconed rows large too.
    const large = entry.large || (largeIcons && !!entry.icon);
    const iconSize = large ? RIBBON_ICON_LARGE : RIBBON_ICON;
    const hasSubmenu = hasFlyout(entry);
    return {
      key: entry.key,
      label: entry.text,
      title: entry.title,
      disabled: entry.disabled,
      className: rowClass(large, textOnly, largeIcons && !entry.icon),
      // The wrapper keeps antd's own icon class off the svg, whose class names the artwork. Rows
      // without an icon keep the empty icon column, as the reference does (text-only menus have none).
      icon:
        textOnly || (largeIcons && !entry.icon) ? undefined : (
          <span className="os-ribbon-menu-icon">
            {entry.icon ? (
              <DesignerIcon className={entry.icon} size={iconSize} />
            ) : null}
          </span>
        ),
      extra: entry.arrow ? (
        <span
          aria-hidden="true"
          className="os-ribbon-menu-arrow gc-designer-ribbon-list-item-arrow"
        />
      ) : undefined,
      ...{
        'aria-label': entry.title,
        'aria-haspopup': hasSubmenu ? 'menu' : undefined,
        'aria-expanded': hasSubmenu ? openKey === entry.key : undefined,
        'data-command': `menu.${entry.name}`,
        'data-ribbon-entry': entry.key,
      },
      onClick: ({ domEvent }) => handlers.onActivate(entry, domEvent),
      onMouseEnter: ({ domEvent }) => handlers.onHover(entry, domEvent),
    };
  });
}
