import type { FC } from 'react';
import { Button } from 'antd';
import { resolveText } from './resolve.ts';
import { useDesigner } from './store.ts';
import { DesignerIcon } from './icons.tsx';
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

const TAB_LABEL: Record<DockPane, { resource: string; fallback: string }> = {
  threaded: {
    resource: '${res.panels.threadedComments}',
    fallback: 'Threaded Comments',
  },
  selection: { resource: '${res.panels.selection}', fallback: 'Selection' },
  pivot: { resource: '${res.pivotPanel.title}', fallback: 'PivotTable Fields' },
};

interface DockStackTabProps {
  pane: DockPane;
}

export const DockStackTab: FC<DockStackTabProps> = ({ pane }) => {
  const designer = useDesigner();
  const label =
    resolveText(TAB_LABEL[pane].resource, designer.resources) ||
    TAB_LABEL[pane].fallback;
  const visible = dockPaneVisible(designer, pane);
  return (
    <Button
      className="gc-designer-dv-stack-tab"
      type={visible ? 'primary' : 'text'}
      aria-pressed={visible}
      aria-label={label}
      title={label}
      onClick={() => activateDockPane(designer, pane)}
      icon={
        <span className={`gc-designer-dv-stack-icon ${TAB_ICON[pane]}`}>
          <DesignerIcon className={TAB_GLYPH[pane]} size={20} />
        </span>
      }
    />
  );
};
