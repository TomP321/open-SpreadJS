import { ConfigProvider, Menu, theme } from 'antd';
import { type CSSProperties, type FC } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import type { ContextMenuState } from './designer-api.ts';
import { useContextMenuMount } from './use-context-menu-mount.ts';
import { resolveText } from './resolve.ts';
import { contextMenuEntries } from './context-menu-model.ts';
import { contextAntItems } from './context-menu-render.tsx';
import { useContextMenuNavigation } from './context-menu-navigation.ts';
import {
  contextMenuTheme,
  contextSurfaceColours,
} from './context-menu-theme.ts';
import { popupFontFamily } from './designer-class/default-ui-theme.ts';

const ContextMenuSurface: FC<{ menu: ContextMenuState }> = ({ menu }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const entries = contextMenuEntries(designer, menu);
  const handleClose = (): void => {
    designer.contextMenu = null;
    designer.invalidate();
  };
  const nav = useContextMenuNavigation(entries, handleClose);
  const mountMenu = useContextMenuMount(menu, nav.handleKey);
  const items = contextAntItems(
    entries,
    (label) => resolveText(label, designer.resources),
    nav.setHighlight,
    (entry, nested) => {
      if (nested) handleClose();
      entry.action?.();
      if (!nested) handleClose();
    },
    (key) =>
      nav.handleOpenChange(
        key === 'contextMenu.tabPosition' && nav.openKeys.includes(key)
          ? []
          : [key],
      ),
    token,
  );
  const surfaceStyle: CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    fontFamily: popupFontFamily(token.fontFamily),
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    ...contextSurfaceColours(token),
    borderRadius: token.borderRadiusLG,
  };
  return (
    <div
      ref={mountMenu}
      className="os-context-surface gc-designer-context-menu"
      style={surfaceStyle}
      onContextMenu={(event) => event.preventDefault()}
    >
      <ConfigProvider theme={contextMenuTheme(token)}>
        <Menu
          mode="vertical"
          expandIcon={<span className="os-context-arrow" />}
          className="os-context-menu-list"
          aria-label="Context Menu"
          items={items}
          openKeys={nav.openKeys}
          onOpenChange={nav.handleOpenChange}
          selectedKeys={nav.highlight ? [nav.highlight] : []}
          getPopupContainer={(trigger) =>
            trigger.closest<HTMLElement>('.os-context-surface') ?? designer.host
          }
          style={{ borderInlineEnd: 0, borderRadius: token.borderRadiusLG }}
        />
      </ConfigProvider>
    </div>
  );
};

/**
 * Only this wrapper subscribes to the designer: closing the menu (`contextMenu = null`) notifies the
 * subscribers, and a surface that subscribed on its own could render once more with no menu to draw.
 */
export const DesignerContextMenu: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  return designer.contextMenu ? (
    <ContextMenuSurface menu={designer.contextMenu} />
  ) : null;
};
