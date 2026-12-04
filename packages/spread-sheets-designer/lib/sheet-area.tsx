import React, { useCallback, type FC } from 'react';
import { theme } from 'antd';
import { useDesigner } from './store.ts';
import { handleSheetContextMenu } from './sheet-area/context-menu.ts';
import { handleSheetDoubleClick } from './sheet-area/shape-double-click.ts';

export { tabStripMenuTarget } from './sheet-area/context-menu.ts';

/* Sheet + status --------------------------------------------------------- */

export const SheetArea: FC = () => {
  const d = useDesigner();
  const { token } = theme.useToken();
  const bindSheetArea = useCallback((target: HTMLDivElement | null): void => {
    if (!target) return;
    if (d.sheetHost.parentElement !== target) target.appendChild(d.sheetHost);
  }, [d]);
  const onContextMenu = (event: React.MouseEvent): void => handleSheetContextMenu(d, event);
  const onDoubleClick = (event: React.MouseEvent): void => handleSheetDoubleClick(d, event);
  return <div className="gc-designer-sheet-area" style={{ background: token.colorBgContainer }} ref={bindSheetArea} onContextMenu={onContextMenu} onDoubleClick={onDoubleClick} />;
};
