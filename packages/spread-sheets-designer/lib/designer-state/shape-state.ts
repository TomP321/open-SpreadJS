import type { CommandState } from '../types.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { selectedShapes as insertSelectedShapes } from '../commands/insert.ts';
import { hasSelectedChart } from '../contextual-actions/chart-selection.ts';

export function applyShapeState(
  commandName: string,
  state: CommandState,
  d: Designer,
): boolean {
  switch (commandName) {
    case 'shapeGroup':
      state.enabled = d.selectedShapeCount() >= 2;
      break;
    case 'shapeUnGroup':
      state.enabled = insertSelectedShapes(d).some(
        (shape) => String(shape.shapeType?.()) === '3' || !!shape.groupId?.(),
      );
      break;
    /* Alt Text, Align, Size and the quick styles also apply to a selected chart; the other shape commands need a shape. */
    case 'shapeAlign':
    case 'shapeSize':
    case 'shapeAltText':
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
    case 'shapeStyle21':
      state.enabled = d.hasSelectedShapes() || hasSelectedChart(d);
      break;
    case 'changeShape':
    case 'shapeRotate':
    case 'shapeFormatPane':
      state.enabled = d.hasSelectedShapes();
      break;
    default:
      return false;
  }
  return true;
}
