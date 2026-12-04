import { Menu, theme } from 'antd';
import { type CSSProperties, type FC } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import { useContextMenuMount } from './use-context-menu-mount.ts';
import { resolveText } from './resolve.ts';
import { contextMenuEntries } from './context-menu-model.ts';
import { contextAntItems } from './context-menu-render.tsx';
import { useContextMenuNavigation } from './context-menu-navigation.ts';

export const DesignerContextMenu: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  const { token } = theme.useToken();
  const menu = designer.contextMenu!;
  const entries = contextMenuEntries(designer, menu);
  const handleClose = (): void => { designer.contextMenu = null; designer.invalidate(); };
  const nav = useContextMenuNavigation(entries, handleClose);
  const mountMenu = useContextMenuMount(nav.handleKey);
  const items = contextAntItems(
    entries,
    (label) => resolveText(label, designer.resources),
    nav.setHighlight,
    (entry, nested) => {
      if (nested) handleClose();
      entry.action?.();
      if (!nested) handleClose();
    },
    (key) => nav.handleOpenChange(key === 'contextMenu.tabPosition' && nav.openKeys.includes(key) ? [] : [key]),
    token,
  );
  const surfaceStyle: CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    color: token.colorText,
    boxShadow: token.boxShadowSecondary,
    borderRadius: token.borderRadiusLG,
    background: token.colorBgElevated,
  };
  return (
    <div ref={mountMenu} className="os-context-surface"
      style={surfaceStyle}
      onContextMenu={(event) => event.preventDefault()}>
      <Menu
        mode="vertical"
        className="os-context-menu-list"
        aria-label="Context Menu"
        items={items}
        openKeys={nav.openKeys}
        onOpenChange={nav.handleOpenChange}
        selectedKeys={nav.highlight ? [nav.highlight] : []}
        getPopupContainer={(trigger) => trigger.closest<HTMLElement>('.os-context-surface') ?? designer.host}
        style={{ borderInlineEnd: 0, borderRadius: token.borderRadiusLG }}
      />
    </div>
  );
};
