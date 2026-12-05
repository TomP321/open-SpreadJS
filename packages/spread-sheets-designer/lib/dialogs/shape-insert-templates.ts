import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { editor, row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

/** TASK 68: Insert Slicer — the trial lists the pivot fields that can get a slicer. */
export const insertSlicerTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.InsertSlicerDialogTemplate ?? 'insertSlicerDialogTemplate',
  title: sr('insertSlicer'),
  modal: true,
  content: [{ type: 'SlicerFieldList' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** Barcode dialog (TASK 68): the trial's nine common fields; per-type options
 *  appear after a Barcode Type is chosen. Rendered by our `BarcodeBody` widget. */
export const barcodeTemplate: IDialogTemplate = {
  templateName: 'barcodeDialogTemplate',
  title: sr('barcodeDialog'),
  modal: true,
  content: [{ type: 'BarcodeBody' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** "Size and Position" dialog for the selected shape (Shape Format tab, Size dropdown). */
export const shapeSizeTemplate: IDialogTemplate = {
  templateName: 'shapeSizeDialogTemplate',
  title: sr('sizeAndPosition'),
  modal: true,
  content: [
    row([
      text(sr('leftPx'), 'gc-dialog-label'),
      {
        type: 'NumberEditor',
        bindingPath: 'left',
        className: 'gc-shape-size-left',
      },
    ]),
    row([
      text(sr('topPx'), 'gc-dialog-label'),
      {
        type: 'NumberEditor',
        bindingPath: 'top',
        className: 'gc-shape-size-top',
      },
    ]),
    row([
      text(sr('widthPx'), 'gc-dialog-label'),
      {
        type: 'NumberEditor',
        bindingPath: 'width',
        className: 'gc-shape-size-width',
      },
    ]),
    row([
      text(sr('heightPx'), 'gc-dialog-label'),
      {
        type: 'NumberEditor',
        bindingPath: 'height',
        className: 'gc-shape-size-height',
      },
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** Camera dialog ("Create camera shape"): choose the range the camera mirrors. */
export const cameraTemplate: IDialogTemplate = {
  templateName: 'cameraShapeDialogTemplate',
  title: sr('createCameraShape'),
  modal: true,
  content: [
    text(sr('whereIsTheDataForYourCameraShape'), 'gc-camera-question'),
    row(
      [
        editor('reference', 'gc-camera-reference'),
        {
          type: 'RangePickButton',
          target: 'reference',
          className: 'gc-camera-pick',
        },
      ],
      'gc-camera-range-row',
    ),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
