import React, { useCallback, type FC } from 'react';
import { theme } from 'antd';
import { useDesigner } from './store.ts';
import { handleSheetContextMenu } from './sheet-area/context-menu.ts';
import { handleSheetDoubleClick } from './sheet-area/shape-double-click.ts';

export { tabStripMenuTarget } from './sheet-area/context-menu.ts';

/* Sheet + status --------------------------------------------------------- */

export const SheetArea: FC = () => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const bindSheetArea = useCallback(
    (target: HTMLDivElement | null): void => {
      if (!target) return;
      if (designer.sheetHost.parentElement !== target)
        target.appendChild(designer.sheetHost);
    },
    [designer],
  );
  const handleContextMenu = (event: React.MouseEvent): void =>
    handleSheetContextMenu(designer, event);
  const handleDoubleClick = (event: React.MouseEvent): void =>
    handleSheetDoubleClick(designer, event);
  return (
    <div
      className="gc-designer-sheet-area"
      style={{ background: token.colorBgContainer }}
      ref={bindSheetArea}
      onContextMenu={handleContextMenu}
      onDoubleClick={handleDoubleClick}
    />
  );
};
