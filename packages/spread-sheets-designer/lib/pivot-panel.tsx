/**
 * The right-docked "PivotTable Fields" panel of the designer (TASK 47 item 2)
 * and its field-settings popup menu. The panel body is the core
 * `GC.Spread.Pivot.PivotPanel` (fields list with checkboxes, the four drag
 * areas, Defer Layout Update and Views); this shell provides the trial's dock
 * wrapper, the title-bar close button and the chevron menu (Move …, Remove
 * Field, Field/Value Field Settings…) over the panel's own DOM.
 */
import { type FC } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import { dockPaneVisible, setDockPane } from './dock-panes.ts';
import { resolveText } from './resolve.ts';
import { PanelFrame } from './panel-frame.tsx';
import { usePivotPanelHost } from './pivot-ui/use-pivot-panel-host.ts';

export const PivotFieldListPanel: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  const { attachHost, releaseHost } = usePivotPanelHost();
  const handleClose = (): void => {
    // Trial: the panel's X button is a manual close — the panel stops following the selection
    // until a pivot is created or the Field List command opens it again (probe t77-manualclose).
    setDockPane(designer, 'pivot', false);
    designer._pivotFieldListFollow = false;
    designer._pivotFieldListName = null;
  };
  // Trial behaviour: after the first open the panel stays mounted and is only hidden (TASK 77:
  // it is also hidden while another pane of the dock stack is the visible one).
  // TASK 147: the field list uses the shared panel frame (resize-container > panel-dialog-container,
  // close button inside it), the `gc-designer-pivot-table-fields` class moves to the content element
  // (that is how the official nests it: `pivot-table-panel > ... > panel-dialog-container > pivot-table-fields`).
  return (
    <PanelFrame
      pane="gc-designer-pivot-table-panel"
      closeLabel={
        resolveText('${res.panels.close}', designer.resources) || 'Close'
      }
      onClose={handleClose}
      style={
        designer.pivotFieldListOpen && dockPaneVisible(designer, 'pivot')
          ? undefined
          : { display: 'none' }
      }
    >
      <div className="gc-designer-pivot-table-fields" ref={releaseHost}>
        <div className="gc-designer-pivot-table-fields-host" ref={attachHost} />
      </div>
    </PanelFrame>
  );
};

export { PivotItemMenu } from './pivot-ui/item-menu.tsx';
export { pivotItemMenuItems } from './pivot-ui/item-menu-model.ts';
