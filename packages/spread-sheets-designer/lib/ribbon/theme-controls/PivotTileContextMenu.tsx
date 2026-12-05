import { Menu, theme } from 'antd';
import { useCallback, useRef, type FC } from 'react';
import { resource } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';

export interface PivotTileContext {
  name: string;
  builtIn: boolean;
  x: number;
  y: number;
}

export interface PivotTileContextMenuProps {
  target: PivotTileContext;
  onPick: (name: string) => void;
  onClose: () => void;
}

export const PivotTileContextMenu: FC<PivotTileContextMenuProps> = ({
  target,
  onPick,
  onClose,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const unsubscribe = useRef<(() => void) | null>(null);
  const menuRef = useCallback(
    (element: HTMLDivElement | null) => {
      unsubscribe.current?.();
      unsubscribe.current = null;
      if (!element) return;
      const handleOutsideClick = (event: MouseEvent): void => {
        if (event.target instanceof Node && !element.contains(event.target))
          onClose();
      };
      document.addEventListener('mousedown', handleOutsideClick, true);
      unsubscribe.current = () =>
        document.removeEventListener('mousedown', handleOutsideClick, true);
    },
    [onClose],
  );
  const actions = [
    {
      key: 'apply',
      label: resource(designer, '${res.apply}') || 'Apply',
      run: () => onPick(target.name),
    },
    {
      key: 'modify',
      label: resource(designer, '${res.modifyStyle}') || 'Modify...',
      run: () => {
        designer.openMenu = null;
        designer.showNewPivotTableStyleDialog(target.name);
      },
    },
    {
      key: 'duplicate',
      label: resource(designer, '${res.duplicateStyle}') || 'Duplicate...',
      run: () => designer.duplicatePivotTheme(target.name, target.builtIn),
    },
    {
      key: 'delete',
      label: resource(designer, '${res.delete}') || 'Delete',
      run: () => designer.deletePivotTheme(target.name),
    },
    {
      key: 'default',
      label: resource(designer, '${res.setAsDefault}') || 'Set As Default',
      run: () => designer.setDefaultPivotTheme(target.name),
    },
  ];
  const items = actions.filter(
    ({ key }) =>
      !target.builtIn ||
      key === 'apply' ||
      key === 'duplicate' ||
      key === 'default',
  );
  return (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        left: target.x,
        top: target.y,
        zIndex: token.zIndexPopupBase + 11000,
        boxShadow: token.boxShadowSecondary,
        background: token.colorBgElevated,
        borderRadius: token.borderRadiusLG,
        padding: token.paddingXXS,
        border: `1px solid ${token.colorBorderSecondary}`,
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <Menu
        selectable={false}
        mode="vertical"
        aria-label="Pivot table style actions"
        items={items.map(({ key, label }) => ({ key, label }))}
        style={{ borderInlineEnd: 0 }}
        onClick={({ key }) => {
          onClose();
          items.find((item) => item.key === key)?.run();
        }}
      />
    </div>
  );
};
