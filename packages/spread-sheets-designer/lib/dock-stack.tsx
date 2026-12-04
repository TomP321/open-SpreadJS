/**
 * TASK 77 — the shared right dock stack (see `dock-panes.ts` for the measured semantics):
 * the visible pane (315px) plus a 39px tab rail of the open panes when two or more are mounted.
 * The rail reproduces the trial's `dv-stack` markup: 40x40 tabs top-down, each holding the pane's
 * 20x20 icon (our own vectors from `icons.tsx`), the visible pane's tab carrying the green left bar.
 */
import type { CSSProperties, FC } from 'react';
import { theme } from 'antd';
import { useDesigner, useDesignerVersion } from './store.ts';
import { DockStackTab } from './dock-stack-tab.tsx';
import { ThreadedCommentPanel } from './threaded-comments.tsx';
import { SelectionPanePanel } from './selection-pane.tsx';
import { PivotFieldListPanel } from './pivot-panel.tsx';
import { dockPaneVisible } from './dock-panes.ts';

export const DockStack: FC = () => {
  const d = useDesigner();
  useDesignerVersion();
  const { token } = theme.useToken();
  // The existing host font variable is read by its legacy button/input rules.
  const dockStyle: CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    color: token.colorText,
  };
  const panes = d._dockPanes ?? [];
  if (!panes.length && !d.pivotFieldListMounted) return null;
  return (
    <div className="gc-designer-dv-stack-container gc-designer-component-container gc-designer-flex-default" style={dockStyle}>
      {panes.length > 1 && (
        <div className="gc-designer-dv-stack-tab-container" style={{ background: token.colorBgContainer }}>
          {panes.map((pane) => <DockStackTab key={pane} pane={pane} />)}
        </div>
      )}
      {d.pivotFieldListMounted && <PivotFieldListPanel />}
      {dockPaneVisible(d, 'threaded') && <ThreadedCommentPanel />}
      {dockPaneVisible(d, 'selection') && <SelectionPanePanel />}
    </div>
  );
};
