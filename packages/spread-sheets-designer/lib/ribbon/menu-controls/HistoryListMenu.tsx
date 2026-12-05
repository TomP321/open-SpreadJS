import { Menu, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { RibbonMenuState } from '../../designer-api.ts';
import { HISTORY_LABELS, historyUndoSteps } from './history-model.ts';

interface HistoryListMenuProps {
  menu: RibbonMenuState;
}

export const HistoryListMenu: FC<HistoryListMenuProps> = ({ menu }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const undo = menu.command === 'undoList';
  const manager = designer.getWorkbook().undoManager();
  const entries = undo ? manager.getUndoStack() : manager.getRedoStack();
  const items = entries
    .map((entry, index) => {
      const label = HISTORY_LABELS[entry.cmd] ?? entry.cmd;
      const steps = historyUndoSteps(entries, index);
      return {
        key: String(steps),
        label,
        'aria-label': label,
        onClick: () => {
          for (let stepIndex = 0; stepIndex < steps; stepIndex++) {
            if (undo) manager.undo();
            else manager.redo();
          }
          designer.openMenu = null;
          designer.invalidate();
        },
      };
    })
    .reverse();
  return (
    <Menu
      mode="vertical"
      selectable={false}
      items={items}
      style={{
        borderInlineEnd: 0,
        maxHeight: token.controlHeight * 12,
        overflowY: 'auto',
      }}
    />
  );
};
