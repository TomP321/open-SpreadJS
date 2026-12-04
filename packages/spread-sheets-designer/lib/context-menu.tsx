import { Menu, theme } from 'antd';
import { type CSSProperties, type FC, useCallback, useRef } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import { placeMenu, BOTTOM_RESERVE } from './menu-placement.ts';
import { resolveText } from './resolve.ts';
import { contextMenuEntries } from './context-menu-model.ts';
import { contextAntItems } from './context-menu-render.tsx';
import { useContextMenuNavigation } from './context-menu-navigation.ts';

export const DesignerContextMenu: FC = () => {
  const d = useDesigner();
  useDesignerVersion();
  const { token } = theme.useToken();
  const menu = d.contextMenu!;
  const entries = contextMenuEntries(d, menu);
  const close = (): void => { d.contextMenu = null; d.invalidate(); };
  const nav = useContextMenuNavigation(entries, close);
  const keyHandler = useRef(nav.handleKey);
  keyHandler.current = nav.handleKey;
  const cleanup = useRef<() => void>(() => undefined);
  // Keep workbook focus and intercept its navigation keys while the contextual menu is present.
  const mountMenu = useCallback((element: HTMLDivElement | null): void => {
    cleanup.current();
    if (!element) return;
    const updatePosition = (): void => {
      const host = d.host.getBoundingClientRect();
      const bounds = { innerWidth: window.innerWidth, innerHeight: window.innerHeight, minTop: d.sheetHost.getBoundingClientRect().top };
      const list = element.querySelector<HTMLElement>('.os-context-menu-list');
      if (list) list.style.maxHeight = `${Math.max(0, bounds.innerHeight - bounds.minTop - BOTTOM_RESERVE)}px`;
      const place = placeMenu(menu.x, menu.y, element.offsetWidth, element.offsetHeight, bounds);
      element.style.left = `${place.left - host.left}px`;
      element.style.top = `${place.top - host.top}px`;
    };
    updatePosition();
    // Font and control tokens can resize an open menu; keep its pointer anchor clamped.
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updatePosition) : null;
    observer?.observe(element);
    const onDown = (event: PointerEvent): void => {
      const target = event.target;
      if (!(target instanceof Element) || element.contains(target)) return;
      d.contextMenu = null;
      d.invalidate();
      const workbookHost = d.getWorkbook().getHost();
      if (event.button === 0 && workbookHost?.contains(target)) {
        event.stopPropagation();
        event.preventDefault();
      }
    };
    const onKey = (event: KeyboardEvent): void => keyHandler.current(event);
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    cleanup.current = () => {
      observer?.disconnect();
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [d, menu.x, menu.y, menu.kind]);
  const items = contextAntItems(
    entries,
    (label) => resolveText(label, d.resources),
    nav.setHighlight,
    (entry, nested) => {
      if (nested) close();
      entry.action?.();
      if (!nested) close();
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
        getPopupContainer={(trigger) => trigger.closest<HTMLElement>('.os-context-surface') ?? d.host}
        style={{ borderInlineEnd: 0, borderRadius: token.borderRadiusLG }}
      />
    </div>
  );
};
