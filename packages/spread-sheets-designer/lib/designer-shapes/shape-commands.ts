import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { shapesOf } from '../core-internals.ts';
import { selectedShapes as insertSelectedShapes } from '../commands/insert.ts';
import { beginShapeTextEdit } from './shape-text.ts';
import {
  showShapeLinkDialog,
  saveShapeAsPicture,
} from './shape-link-picture.ts';
import { armDrawTool } from './draw-tool.ts';
import {
  alignSelectedShapes,
  rotateSelected,
  distributeSelected,
} from './shape-alignment.ts';
import { showShapeSizeDialog } from './shape-size.ts';
import { hasSelectedChart } from '../contextual-actions/chart-selection.ts';
import { SHAPE_STYLE_TILES } from '../ribbon/gallery-controls/shape-style-presets.ts';
import { snapSelectedToGrid, snapSelectedToShapes } from './shape-snapping.ts';
import { applyStyleToCharts } from './chart-quick-style.ts';

/* Insert-tab shape commands (context menu / ribbon). */
export function executeShapeCommand(
  d: Designer,
  name: string,
  value?: unknown,
): void {
  const sheet = activeSheet(d);
  const shapes = shapesOf(sheet);
  const selected = insertSelectedShapes(d);
  switch (name) {
    case 'contextMenuCutShapes':
    case 'contextMenuCopyShapes': {
      d._shapeClipboard = selected.map((shape) =>
        JSON.parse(JSON.stringify(shape.toJSON())),
      );
      if (name === 'contextMenuCutShapes') d.runUndoable('deleteShapes', {});
      break;
    }
    case 'pasteShapes': {
      if (!d._shapeClipboard?.length) return;
      d.runUndoable('pasteShapes', { items: d._shapeClipboard });
      break;
    }
    case 'bringShapeForward':
      for (const shape of selected) shapes.bringForward(String(shape.name()));
      break;
    /* The trial's Arrange split button applies "Bring Forward" on the main click. */
    case 'shapeArrange':
      for (const shape of selected) shapes.bringForward(String(shape.name()));
      break;
    case 'sendShapeBackward':
      for (const shape of selected) shapes.sendBackward(String(shape.name()));
      break;
    case 'bringShapeToFront':
      for (const shape of selected) shapes.bringToFront(String(shape.name()));
      break;
    case 'sendShapeToBack':
      for (const shape of selected) shapes.sendToBack(String(shape.name()));
      break;
    case 'shapeGroup':
      shapes.group(selected);
      break;
    case 'shapeUnGroup':
      for (const shape of selected) shapes.ungroup(shape);
      break;
    case 'deleteShapes':
    case 'contextMenuDeleteShapes':
      d.runUndoable('deleteShapes', {});
      break;
    case 'shapeAltText':
      if (!selected.length && hasSelectedChart(d)) {
        d.showChartAltTextDialog();
        break;
      }
      d._formatShapePanel = selected.length
        ? String(selected[0].name())
        : d._formatShapePanel;
      break;
    case 'formatShapes':
    case 'shapeFormatPane':
      d._formatShapePanel = selected.length
        ? String(selected[0].name())
        : d._formatShapePanel;
      break;
    case 'editShapeText':
      beginShapeTextEdit(d);
      return;
    case 'editShapeHyperlink':
      showShapeLinkDialog(d);
      break;
    case 'removeShapeHyperlink':
      for (const shape of selected) shape.hyperlink(null);
      break;
    case 'saveAsPicture':
      saveShapeAsPicture(d);
      break;
    /* Shape Format ribbon tab (task 8). */
    case 'shapeFormatInsertShapes':
      armDrawTool(d, { kind: 'shape', galleryId: 'rectangle' });
      break;
    case 'changeShape':
      if (value !== undefined)
        for (const shape of selected)
          if (typeof shape.shapeType === 'function')
            shape.shapeType(Number(value));
      break;
    case 'shapeRotate': {
      for (const shape of selected) {
        const current = Number(shape.rotation() ?? 0);
        let next: number;
        switch (value) {
          case 'left':
            next = current - 90;
            break;
          case 'reset':
            next = 0;
            break;
          default:
            next = current + 90;
            break;
        }
        shape.rotation(((next % 360) + 360) % 360);
      }
      break;
    }
    case 'shapeAlign':
      alignSelectedShapes(selected, String(value ?? 'left'));
      break;
    case 'shapeSize':
      showShapeSizeDialog(d, selected[0]);
      break;
    /* TASK 74: the trial's Shape Format command ids. The split-button parents
     * (`shapeCommandGroup`, `bringShapeForwardGroup`, ...) run their default
     * action on the main click, exactly like the trial's ribbon. */
    case 'insertShapeList':
      armDrawTool(d, { kind: 'shape', galleryId: 'rectangle' });
      break;
    case 'shapeCommandGroup':
      shapes.group(selected);
      break;
    case 'shapeRightRotate90':
      rotateSelected(selected, 90);
      break;
    case 'shapeLeftRotate':
      rotateSelected(selected, -90);
      break;
    case 'shapeAlignLeft':
      alignSelectedShapes(selected, 'left');
      break;
    case 'shapeAlignCenter':
      alignSelectedShapes(selected, 'center');
      break;
    case 'shapeAlignRight':
      alignSelectedShapes(selected, 'right');
      break;
    case 'shapeAlignTop':
      alignSelectedShapes(selected, 'top');
      break;
    case 'shapeAlignMiddle':
      alignSelectedShapes(selected, 'middle');
      break;
    case 'shapeAlignBottom':
      alignSelectedShapes(selected, 'bottom');
      break;
    case 'shapeHorizontalDistribute':
      distributeSelected(selected, 'horizontal');
      break;
    case 'shapeShapeVerticalDistribute':
      distributeSelected(selected, 'vertical');
      break;
    case 'shapeSnapToGrid':
      snapSelectedToGrid(d, selected);
      break;
    case 'shapeSnapToShape':
      snapSelectedToShapes(selected);
      break;
    case 'shapeSizeHeight': {
      const height = Number(value);
      if (Number.isFinite(height) && height > 0)
        for (const shape of selected) shape.height(height);
      break;
    }
    case 'shapeSizeWidth': {
      const width = Number(value);
      if (Number.isFinite(width) && width > 0)
        for (const shape of selected) shape.width(width);
      break;
    }
    case 'bringShapeForwardGroup':
      for (const shape of selected) shapes.bringForward(String(shape.name()));
      break;
    case 'sendShapeBackwardGroup':
      for (const shape of selected) shapes.sendBackward(String(shape.name()));
      break;
    case 'shapeStyle1':
    case 'shapeStyle2':
    case 'shapeStyle3':
    case 'shapeStyle4':
    case 'shapeStyle5':
    case 'shapeStyle6':
    case 'shapeStyle7':
    case 'shapeStyle8':
    case 'shapeStyle9':
    case 'shapeStyle10':
    case 'shapeStyle11':
    case 'shapeStyle12':
    case 'shapeStyle13':
    case 'shapeStyle14':
    case 'shapeStyle15':
    case 'shapeStyle16':
    case 'shapeStyle17':
    case 'shapeStyle18':
    case 'shapeStyle19':
    case 'shapeStyle20':
    case 'shapeStyle21': {
      // The tile colours of the Shape Styles gallery: the first row keeps a white fill, the other two fill with the accent.
      const preset = SHAPE_STYLE_TILES.find((tile) => tile.command === name);
      if (!preset) break;
      if (!selected.length) {
        applyStyleToCharts(d, preset);
        break;
      }
      for (const shape of selected)
        shape
          .fill({ visible: true, color: preset.fill, transparency: 0 })
          .line({ visible: true, color: preset.line, width: 1, dash: 0 });
      break;
    }
    default:
      break;
  }
  d.invalidate();
}
