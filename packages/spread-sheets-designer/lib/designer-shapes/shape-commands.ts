import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { shapesOf } from '../core-internals.ts';
import { selectedShapes as insertSelectedShapes } from '../commands/insert.ts';
import { beginShapeTextEdit } from './shape-text.ts';
import { showShapeLinkDialog, saveShapeAsPicture } from './shape-link-picture.ts';
import { armDrawTool } from './draw-tool.ts';
import { alignSelectedShapes, rotateSelected, distributeSelected } from './shape-alignment.ts';
import { showShapeSizeDialog } from './shape-size.ts';
import { snapSelectedToGrid, snapSelectedToShapes } from './shape-snapping.ts';

/* Insert-tab shape commands (context menu / ribbon). */
export function executeShapeCommand(d: Designer, name: string, value?: unknown): void {
  const sheet = activeSheet(d);
  const shapes = shapesOf(sheet);
  const selected = insertSelectedShapes(d);
  switch (name) {
    case 'contextMenuCutShapes': case 'contextMenuCopyShapes': {
      d._shapeClipboard = selected.map(shape => JSON.parse(JSON.stringify(shape.toJSON())));
      if (name === 'contextMenuCutShapes') d.runUndoable('deleteShapes', {});
      break;
    }
    case 'pasteShapes': {
      if (!d._shapeClipboard?.length) return;
      d.runUndoable('pasteShapes', { items: d._shapeClipboard });
      break;
    }
    case 'bringShapeForward': for (const shape of selected) shapes.bringForward(String(shape.name())); break;
    /* The trial's Arrange split button applies "Bring Forward" on the main click. */
    case 'shapeArrange': for (const shape of selected) shapes.bringForward(String(shape.name())); break;
    case 'sendShapeBackward': for (const shape of selected) shapes.sendBackward(String(shape.name())); break;
    case 'bringShapeToFront': for (const shape of selected) shapes.bringToFront(String(shape.name())); break;
    case 'sendShapeToBack': for (const shape of selected) shapes.sendToBack(String(shape.name())); break;
    case 'shapeGroup': shapes.group(selected); break;
    case 'shapeUnGroup': for (const shape of selected) shapes.ungroup(shape); break;
    case 'deleteShapes': case 'contextMenuDeleteShapes': d.runUndoable('deleteShapes', {}); break;
    case 'formatShapes': case 'shapeAltText': case 'shapeFormatPane': d._formatShapePanel = selected.length ? String(selected[0].name()) : d._formatShapePanel; break;
    case 'editShapeText': beginShapeTextEdit(d); return;
    case 'editShapeHyperlink': showShapeLinkDialog(d); break;
    case 'removeShapeHyperlink': for (const shape of selected) shape.hyperlink(null); break;
    case 'saveAsPicture': saveShapeAsPicture(d); break;
    /* Shape Format ribbon tab (task 8). */
    case 'shapeFormatInsertShapes': armDrawTool(d, { kind: 'shape', galleryId: 'rectangle' }); break;
    case 'changeShape': if (value !== undefined) for (const shape of selected) if (typeof shape.shapeType === 'function') shape.shapeType(Number(value)); break;
    case 'shapeRotate': {
      for (const shape of selected) {
        const current = Number(shape.rotation() ?? 0);
        let next: number;
        switch (value) {
          case 'left': next = current - 90; break;
          case 'reset': next = 0; break;
          default: next = current + 90; break;
        }
        shape.rotation(((next % 360) + 360) % 360);
      }
      break;
    }
    case 'shapeAlign': alignSelectedShapes(selected, String(value ?? 'left')); break;
    case 'shapeSize': showShapeSizeDialog(d, selected[0]); break;
    /* TASK 74: the trial's Shape Format command ids. The split-button parents
     * (`shapeCommandGroup`, `bringShapeForwardGroup`, ...) run their default
     * action on the main click, exactly like the trial's ribbon. */
    case 'insertShapeList': armDrawTool(d, { kind: 'shape', galleryId: 'rectangle' }); break;
    case 'shapeCommandGroup': shapes.group(selected); break;
    case 'shapeRightRotate90': rotateSelected(selected, 90); break;
    case 'shapeLeftRotate': rotateSelected(selected, -90); break;
    case 'shapeAlignLeft': alignSelectedShapes(selected, 'left'); break;
    case 'shapeAlignCenter': alignSelectedShapes(selected, 'center'); break;
    case 'shapeAlignRight': alignSelectedShapes(selected, 'right'); break;
    case 'shapeAlignTop': alignSelectedShapes(selected, 'top'); break;
    case 'shapeAlignMiddle': alignSelectedShapes(selected, 'middle'); break;
    case 'shapeAlignBottom': alignSelectedShapes(selected, 'bottom'); break;
    case 'shapeHorizontalDistribute': distributeSelected(selected, 'horizontal'); break;
    case 'shapeShapeVerticalDistribute': distributeSelected(selected, 'vertical'); break;
    case 'shapeSnapToGrid': snapSelectedToGrid(d, selected); break;
    case 'shapeSnapToShape': snapSelectedToShapes(selected); break;
    case 'shapeSizeHeight': { const height = Number(value); if (Number.isFinite(height) && height > 0) for (const shape of selected) shape.height(height); break; }
    case 'shapeSizeWidth': { const width = Number(value); if (Number.isFinite(width) && width > 0) for (const shape of selected) shape.width(width); break; }
    case 'bringShapeForwardGroup': for (const shape of selected) shapes.bringForward(String(shape.name())); break;
    case 'sendShapeBackwardGroup': for (const shape of selected) shapes.sendBackward(String(shape.name())); break;
    case 'shapeStyle1': case 'shapeStyle2': case 'shapeStyle3': case 'shapeStyle4': case 'shapeStyle5': case 'shapeStyle6': case 'shapeStyle7': {
      // Preset order follows the tile frame colors (TASK 55): black-outline, blue, orange, gray, yellow, light blue, green.
      const palette: Record<string, { fill: string; line: string } | null> = {
        shapeStyle1: null, shapeStyle2: { fill: '#4472c4', line: '#2f5597' },
        shapeStyle3: { fill: '#ed7d31', line: '#c55a11' }, shapeStyle4: { fill: '#a5a5a5', line: '#767171' },
        shapeStyle5: { fill: '#ffc000', line: '#bf8f00' }, shapeStyle6: { fill: '#5b9bd5', line: '#2e75b6' },
        shapeStyle7: { fill: '#70ad47', line: '#548235' },
      };
      const style = palette[name];
      for (const shape of selected) {
        if (style) shape.fill({ visible: true, color: style.fill, transparency: 0 }).line({ visible: true, color: style.line, width: 2, dash: 0 });
        else shape.fill({ visible: false, color: '#000000', transparency: 0 }).line({ visible: true, color: '#000000', width: 1, dash: 0 });
      }
      break;
    }
    default: break;
  }
  d.invalidate();
}
