import { type MenuProps, type GlobalToken } from 'antd';
import type { MouseEvent, KeyboardEvent } from 'react';
import { DesignerIcon } from '../../icons.tsx';
import { hasFlyout, type RibbonMenuCommand, type RibbonMenuEntry } from './ribbon-menu-model.ts';
import { RIBBON_ICON, RIBBON_ICON_LARGE } from '../shell/icon-sizes.ts';

type MenuEvent = MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>;

interface RibbonMenuItemHandlers {
  onHover: (entry: RibbonMenuCommand, event: MenuEvent) => void;
  onActivate: (entry: RibbonMenuCommand, event: MenuEvent) => void;
}

export function ribbonMenuItems(
  entries: RibbonMenuEntry[], textOnly: boolean, openKey: string | undefined,
  token: GlobalToken, handlers: RibbonMenuItemHandlers,
): NonNullable<MenuProps['items']> {
  return entries.map((entry) => {
    if (entry.kind === 'divider') return { type: 'divider', key: entry.key };
    if (entry.kind === 'heading') return { type: 'group', key: entry.key, label: entry.title, children: [] };
    const iconSize = entry.large ? RIBBON_ICON_LARGE : RIBBON_ICON;
    const hasSubmenu = hasFlyout(entry);
    return {
      key: entry.key, label: entry.text, title: entry.title, disabled: entry.disabled,
      icon: !textOnly && entry.icon ? <DesignerIcon className={entry.icon} size={iconSize} /> : undefined,
      extra: entry.arrow ? <span aria-hidden="true">›</span> : undefined,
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
