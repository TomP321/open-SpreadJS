/**
 * TASK 77 — the shared right dock stack (see `dock-panes.ts` for the measured semantics):
 * the visible pane (315px) plus a 39px tab rail of the open panes when two or more are mounted.
 * The rail reproduces the trial's `dv-stack` markup: 40x40 tabs top-down, each holding the pane's
 * 20x20 icon (our own vectors from `icons.tsx`), the visible pane's tab carrying the green left bar.
 */
import React from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import { DesignerIcon } from './icons.tsx';
import { ThreadedCommentPanel } from './threaded-comments.tsx';
import { SelectionPanePanel } from './selection-pane.tsx';
import { PivotFieldListPanel } from './pivot-panel.tsx';
import { activateDockPane, dockPaneVisible } from './dock-panes.ts';
import type { DockPane } from './designer-api.ts';

const TAB_ICON: Record<DockPane, string> = {
  // TASK 147: the dv-stack tab carries the official's own icon class on the tab (measured on the trial:
  // `ribbon-button-pivot-table-field-list`, `gc-designer-selection-pane-ribbon`,
  // `gc-designer-threaded-comment-button-icon`); the drawn vector stays our own.
  threaded: 'gc-designer-threaded-comment-button-icon',
  selection: 'gc-designer-selection-pane-ribbon',
  pivot: 'ribbon-button-pivot-table-field-list',
};
const TAB_GLYPH: Record<DockPane, string> = {
  threaded: 'ribbon-button-review-showThreadedComments',
  selection: 'gc-designer-selection-pane-ribbon',
  pivot: 'ribbon-button-pivot-table-field-list',
};

export function DockStack(): React.ReactElement | null {
  const d = useDesigner();
  useDesignerVersion();
  const panes = d._dockPanes ?? [];
  if (!panes.length && !d.pivotFieldListMounted) return null;
  return (
    <div className="gc-designer-dv-stack-container gc-designer-component-container gc-designer-flex-default">
      {panes.length > 1 && (
        <div className="gc-designer-dv-stack-tab-container">
          {panes.map((pane) => (
            <div
              key={pane}
              className={`gc-designer-dv-stack-tab${dockPaneVisible(d, pane) ? ' gc-designer-dv-stack-tab-selected' : ''}`}
              onClick={() => activateDockPane(d, pane)}
            >
              <div className={`gc-designer-dv-stack-icon ${TAB_ICON[pane]}`}>
                <DesignerIcon className={TAB_GLYPH[pane]} size={20} />
              </div>
            </div>
          ))}
        </div>
      )}
      {d.pivotFieldListMounted && <PivotFieldListPanel />}
      {dockPaneVisible(d, 'threaded') && <ThreadedCommentPanel />}
      {dockPaneVisible(d, 'selection') && <SelectionPanePanel />}
    </div>
  );
}
