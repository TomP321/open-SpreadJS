import type { DesignerApi as Designer } from '../designer-api.ts';

export function executeDrawTool(d: Designer, name: string): boolean {
  switch (name) {
    case 'placeInCells':
      void d.placePicture('in');
      return true;
    case 'placeOverCells':
      void d.placePicture('over');
      return true;
    case 'insertCameraShape':
      d.showCameraDialog();
      return true;
    case 'insertBarCode':
      d.showBarcodeDialog();
      return true;
    case 'InsertTextBox':
      d.armDrawTool({ kind: 'textBox' });
      return true;
    case 'insertShape':
      d.armDrawTool({ kind: 'shape', galleryId: 'rectangle' });
      return true;
    case 'insertShapeRectangle':
      d.armDrawTool({ kind: 'shape', galleryId: 'rectangle' });
      return true;
    case 'insertShapeEllipse':
      d.armDrawTool({ kind: 'shape', galleryId: 'oval' });
      return true;
    case 'insertShapeLine':
      d.armDrawTool({ kind: 'shape', galleryId: 'noHeadStraight' });
      return true;
    case 'insertShapeArrow':
      d.armDrawTool({ kind: 'shape', galleryId: 'endArrowHeadStraight' });
      return true;
    case 'insertShapeTriangle':
      d.armDrawTool({ kind: 'shape', galleryId: 'isoscelesTriangle' });
      return true;
    case 'insertShapeDiamond':
      d.armDrawTool({ kind: 'shape', galleryId: 'diamond' });
      return true;
    case 'insertFormControlButton':
      d.armDrawTool({ kind: 'formControl', controlId: 'button' });
      return true;
    case 'insertFormControlCheckbox':
      d.armDrawTool({ kind: 'formControl', controlId: 'checkbox' });
      return true;
    case 'insertFormControlCombo':
      d.armDrawTool({ kind: 'formControl', controlId: 'combobox' });
      return true;
    case 'insertFormControlList':
      d.armDrawTool({ kind: 'formControl', controlId: 'listbox' });
      return true;
    default:
      return false;
  }
}
