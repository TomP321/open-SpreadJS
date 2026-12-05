import type { Spec } from './builders.ts';
import { r } from './builders.ts';

/** Shape Format command names TASK 74 adds to the default command map. The
 *  trial renders the two inline galleries (`insertShapeList`, `changeShapeStyle`)
 *  through its list-preview control; our host keeps the equivalent tiles under
 *  the commands measured in TASK 55 (`shapeStyle1..7` + the styles spinner), so
 *  these two stay registered as behaviour-compatible aliases of the same groups. */
export const shapeDesignCommandSpecs: Record<string, Spec> = {
  insertShapeList: {
    text: r('ribbon.shapeDesign.shape'),
    title: r('ribbon.shapeDesign.insertShape'),
    type: 'dropdown',
    iconClass: 'ribbon-button-shapes',
  },
  changeShapeStyle: {
    text: r('ribbon.shapeDesign.changeShapeStyle'),
    title: r('ribbon.shapeDesign.changeShapeStyle'),
    type: 'dropdown',
    iconClass: 'ribbon-button-shape-change',
    dropdownMaxWidth: 430,
    subCommands: [
      'shapeStyle1',
      'shapeStyle2',
      'shapeStyle3',
      'shapeStyle4',
      'shapeStyle5',
      'shapeStyle6',
      'shapeStyle7',
    ],
  },
  shapeRightRotate90: {
    text: r('ribbon.shapeDesign.rotateright90'),
    title: r('ribbon.shapeDesign.rotateright90'),
    iconClass: 'ribbon-button-rotate-right-90',
  },
  shapeLeftRotate: {
    text: r('ribbon.shapeDesign.rotateleft90'),
    title: r('ribbon.shapeDesign.rotateleft90'),
    iconClass: 'ribbon-button-rotate-left-90',
  },
  shapeCommandGroup: {
    text: r('ribbon.shapeDesign.group'),
    title: r('ribbon.shapeDesign.group'),
    type: 'dropdown',
    iconClass: 'ribbon-thumbnail-shapegroup',
    bigButton: true,
  },
  shapeCommandAlign: {
    text: r('ribbon.shapeDesign.align'),
    title: r('ribbon.shapeDesign.align'),
    type: 'dropdown',
    iconClass: 'ribbon-thumbnail-shapealign',
    bigButton: true,
  },
  shapeAlignLeft: {
    text: r('ribbon.shapeDesign.alignLeft'),
    title: r('ribbon.shapeDesign.alignLeft'),
    iconClass: 'ribbon-button-shape-align-left',
  },
  shapeAlignCenter: {
    text: r('ribbon.shapeDesign.alignCenter'),
    title: r('ribbon.shapeDesign.alignCenter'),
    iconClass: 'ribbon-button-shape-align-center',
  },
  shapeAlignRight: {
    text: r('ribbon.shapeDesign.alignRight'),
    title: r('ribbon.shapeDesign.alignRight'),
    iconClass: 'ribbon-button-shape-align-right',
  },
  shapeAlignTop: {
    text: r('ribbon.shapeDesign.alignTop'),
    title: r('ribbon.shapeDesign.alignTop'),
    iconClass: 'ribbon-button-shape-align-top',
  },
  shapeAlignMiddle: {
    text: r('ribbon.shapeDesign.alignMiddle'),
    title: r('ribbon.shapeDesign.alignMiddle'),
    iconClass: 'ribbon-button-shape-align-middle',
  },
  shapeAlignBottom: {
    text: r('ribbon.shapeDesign.alignBottom'),
    title: r('ribbon.shapeDesign.alignBottom'),
    iconClass: 'ribbon-button-shape-align-bottom',
  },
  shapeHorizontalDistribute: {
    text: r('ribbon.shapeDesign.hDistribute'),
    title: r('ribbon.shapeDesign.hDistribute'),
    iconClass: 'ribbon-button-shape-distribute-horizontal',
  },
  shapeShapeVerticalDistribute: {
    text: r('ribbon.shapeDesign.vDistribute'),
    title: r('ribbon.shapeDesign.vDistribute'),
    iconClass: 'ribbon-button-shape-distribute-vertical',
  },
  shapeSnapToGrid: {
    text: r('ribbon.shapeDesign.snapGrid'),
    title: r('ribbon.shapeDesign.snapGrid'),
    iconClass: 'ribbon-button-shape-snap-grid',
  },
  shapeSnapToShape: {
    text: r('ribbon.shapeDesign.snapShape'),
    title: r('ribbon.shapeDesign.snapShape'),
    iconClass: 'ribbon-button-shape-snap-shape',
  },
  bringShapeForwardGroup: {
    text: r('ribbon.shapeDesign.bringForward'),
    title: r('ribbon.shapeDesign.bringForward'),
    iconClass: 'ribbon-thumbnail-shape-bring-forward',
    bigButton: true,
  },
  sendShapeBackwardGroup: {
    text: r('ribbon.shapeDesign.sendBackward'),
    title: r('ribbon.shapeDesign.sendBackward'),
    iconClass: 'ribbon-thumbnail-shape-send-backward',
    bigButton: true,
  },
  shapeSizeHeight: {
    text: r('ribbon.shapeDesign.height'),
    title: r('ribbon.shapeDesign.heightTitle'),
    type: 'spinner',
    iconClass: 'ribbon-thumbnail-shapesize',
  },
  shapeSizeWidth: {
    text: r('ribbon.shapeDesign.width'),
    title: r('ribbon.shapeDesign.widthTitle'),
    type: 'spinner',
    iconClass: 'ribbon-thumbnail-shapesize',
  },
  /* The trial's group captions double as commands (enablement/style hooks). */
  tableStyleOptions: {
    text: r('ribbon.tableDesign.styleOptions'),
    title: r('ribbon.tableDesign.styleOptions'),
    type: 'checkbox',
  },
};
