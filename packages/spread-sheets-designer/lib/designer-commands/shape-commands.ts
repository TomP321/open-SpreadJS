import type { DesignerApi as Designer } from '../designer-api.ts';

export function executeShape(
  d: Designer,
  name: string,
  value: unknown,
): boolean {
  switch (name) {
    case 'formatShapes':
    case 'editShapeText':
    case 'editShapeHyperlink':
    case 'removeShapeHyperlink':
    case 'saveAsPicture':
    case 'bringShapeForward':
    case 'sendShapeBackward':
    case 'bringShapeToFront':
    case 'sendShapeToBack':
    case 'shapeGroup':
    case 'shapeUnGroup':
    case 'deleteShapes':
    case 'shapeFormatInsertShapes':
    case 'changeShape':
    case 'shapeAltText':
    case 'shapeRotate':
    case 'shapeArrange':
    case 'shapeAlign':
    case 'shapeSize':
    case 'shapeFormatPane':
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
    case 'contextMenuCutShapes':
    case 'contextMenuCopyShapes':
    case 'pasteShapes':
      d.executeShapeCommand(name, value);
      return true;
    default:
      return false;
  }
}
