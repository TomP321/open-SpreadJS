/* Shape / picture / chart operations of the Designer: the draw tool, picture
 * picker, inline text editing, the shape command dispatcher (context menu and
 * Shape Format tab), the shape Size/Link dialogs and the chart Cut/Copy,
 * z-order, Save-as-Picture and chart dialog commands. The class methods are
 * thin wrappers around these functions. */
export { armDrawTool, finishDrawTool } from './designer-shapes/draw-tool.ts';
export { placePicture, pickImageFile } from './designer-shapes/pictures.ts';
export {
  showCameraDialog,
  showBarcodeDialog,
} from './designer-shapes/insert-camera-barcode.ts';
export { showSparklineDialog } from './designer-shapes/sparklines.ts';
export {
  showShapeLinkDialog,
  saveShapeAsPicture,
} from './designer-shapes/shape-link-picture.ts';
export { executeChartCommand } from './designer-shapes/chart-commands.ts';
export { saveChartAsPicture } from './designer-shapes/chart-picture.ts';
export { showChangeChartTypeDialog } from './designer-shapes/chart-type.ts';
export { showSelectDataDialog } from './designer-shapes/chart-data.ts';
export { showMoveChartDialog } from './designer-shapes/chart-move-dialog.ts';
export {
  showChartCommandDialog,
  showChartAltTextDialog,
  showFormatChartAreaDialog,
} from './designer-shapes/chart-dialogs.ts';
export { beginShapeTextEdit } from './designer-shapes/shape-text.ts';
export { executeShapeCommand } from './designer-shapes/shape-commands.ts';
export { showShapeSizeDialog } from './designer-shapes/shape-size.ts';
