import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { setDockPane } from '../dock-panes.ts';

export function executeViewAndDimensions(d: Designer, name: string): boolean {
  switch (name) {
    case 'zoom':
      d.showZoom();
      return true;
    case 'rowHeight':
    case 'cellFormatRowHeight':
      d.showDimensionDialog('row');
      return true;
    case 'columnWidth':
    case 'cellFormatColumnWidth':
      d.showDimensionDialog('column');
      return true;
    case 'zoomDefault':
      activeSheet(d).zoom(1);
      d.invalidate();
      return true;
    case 'zoomSelection':
      d.zoomToSelection();
      d.invalidate();
      return true;
    case 'focusCell':
    case 'focusCellMenuItem':
      d.toggleFocusCell();
      return true;
    case 'focusCellShowAutoHighlight':
      d._focusAutoHighlight = !d._focusAutoHighlight;
      d.invalidate();
      return true;
    case 'selectionPaneButton':
      setDockPane(d, 'selection', !d._selectionPaneOpen);
      return true;
    case 'commandPaletteButton':
      d._commandPaletteOpen = !d._commandPaletteOpen;
      d.invalidate();
      return true;
    case 'showFormulaEditorPanel':
      d._formulaEditorOpen = !d._formulaEditorOpen;
      d.invalidate();
      return true;
    default:
      return false;
  }
}
