import { Menu, theme, type MenuProps } from 'antd';
import { type CSSProperties, type FC, useCallback, useRef } from 'react';
import { useDesigner, useDesignerVersion } from '../store.ts';
import { activePivot, pivotPanelTable } from '../pivot-designer.ts';
import { placeMenu } from '../menu-placement.ts';
import { localizedText } from '../resolve.ts';
import { pivotItemMenuItems } from './item-menu-model.ts';

/** The field-list chevron menu (rendered by app.tsx while `_pivotItemMenu`). */
export const PivotItemMenu: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  const open = designer._pivotItemMenu;
  const { token } = theme.useToken();
  const cleanup = useRef<() => void>(() => undefined);
  const mountMenu = useCallback(
    (element: HTMLDivElement | null): void => {
      cleanup.current();
      if (!element || !open) return;
      const dismiss = (): void => {
        designer._pivotItemMenu = null;
        designer.invalidate();
      };
      const onDocClick = (event: MouseEvent): void => {
        if (event.target instanceof Node && element.contains(event.target))
          return;
        if (designer._pivotItemMenu) dismiss();
      };
      const onKey = (event: KeyboardEvent): void => {
        if (event.key === 'Escape') dismiss();
      };
      const bounds = {
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        minTop: 44,
      };
      const updatePosition = (): void => {
        const place = placeMenu(
          open.x,
          open.y,
          element.offsetWidth,
          element.offsetHeight,
          bounds,
        );
        element.style.left = `${place.left}px`;
        element.style.top = `${place.top}px`;
      };
      updatePosition();
      const observer =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(updatePosition)
          : null;
      observer?.observe(element);
      element
        .querySelector<HTMLElement>('[role=menuitem]:not([aria-disabled=true])')
        ?.focus();
      document.addEventListener('click', onDocClick, true);
      document.addEventListener('keydown', onKey);
      cleanup.current = () => {
        observer?.disconnect();
        document.removeEventListener('click', onDocClick, true);
        document.removeEventListener('keydown', onKey);
      };
    },
    [designer, open],
  );
  if (!open) return null;
  const pivot = pivotPanelTable(designer) ?? activePivot(designer);
  const info = pivot?.getField(open.fieldName);
  if (!pivot || !info) return null;
  const isValue = info.pivotArea === 3;
  // The core field record stores the same numeric area enum accepted by getFieldsByArea.
  const siblings = pivot
    .getFieldsByArea(info.pivotArea)
    .sort((a, b) => (a.pivotIndex ?? 0) - (b.pivotIndex ?? 0));
  const position = siblings.findIndex(
    (field) => field.fieldName === open.fieldName,
  );
  const enabled: Record<string, boolean> = {
    pivotItemMoveUp: position > 0,
    pivotItemMoveDown: position >= 0 && position < siblings.length - 1,
    pivotItemMoveBeginning: position > 0,
    pivotItemMoveEnd: position >= 0 && position < siblings.length - 1,
    pivotItemToFilter: info.pivotArea !== 0,
    pivotItemToRows: info.pivotArea !== 1,
    pivotItemToColumns: info.pivotArea !== 2,
    pivotItemToValues: info.pivotArea !== 3,
    pivotItemRemove: true,
    pivotItemFieldSettings: !isValue,
    pivotItemValueSettings: isValue,
  };
  const handleCommand = (command: string): void => {
    if (enabled[command]) designer.executeSpecial(command, null); // command reads the menu target synchronously
    designer._pivotItemMenu = null;
    designer.invalidate();
  };
  const items: NonNullable<MenuProps['items']> = [];
  for (const item of pivotItemMenuItems(isValue)) {
    if (item.separator)
      items.push({ type: 'divider', key: `sep-${item.command}` });
    items.push({
      key: item.command,
      label: localizedText(designer.resources, item.text, 'pivotPanel'),
      disabled: !enabled[item.command],
    });
  }
  const surface: CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    color: token.colorText,
    boxShadow: token.boxShadowSecondary,
    background: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
  };
  return (
    <div
      className="gc-designer-pivot-item-menu"
      ref={mountMenu}
      onMouseDown={(event) => event.stopPropagation()}
      onClickCapture={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest('[role=menuitem][aria-disabled=true]')
        ) {
          designer._pivotItemMenu = null;
          designer.invalidate();
        }
      }}
      style={surface}
    >
      <Menu
        mode="vertical"
        aria-label="Pivot field settings"
        selectable={false}
        items={items}
        onClick={({ key }) => handleCommand(key)}
        style={{ borderInlineEnd: 0, borderRadius: token.borderRadiusLG }}
      />
    </div>
  );
};
