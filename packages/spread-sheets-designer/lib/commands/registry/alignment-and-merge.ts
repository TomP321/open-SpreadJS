import type { Spec } from './spec.ts';
import { r } from './resources.ts';

export const createAlignmentAndMergeSpecs = (): Record<string, Spec> => ({
  topAlign: {
    title: r('topAlign'),
    type: 'checkbox',
    iconClass: 'ribbon-button-topalign',
  },
  middleAlign: {
    title: r('middleAlign'),
    type: 'checkbox',
    iconClass: 'ribbon-button-middlealign',
  },
  bottomAlign: {
    title: r('bottomAlign'),
    type: 'checkbox',
    iconClass: 'ribbon-button-bottomalign',
  },
  orientationList: {
    title: r('orientation'),
    type: 'dropdown',
    iconClass: 'ribbon-button-orientation',
  },
  angleCounterclockwise: {
    title: r('angleCounterclockwise'),
    iconClass: 'ribbon-button-orientation',
  },
  angleClockwise: {
    title: r('angleClockwise'),
    iconClass: 'ribbon-button-orientation',
  },
  verticalText: { title: r('verticalText') },
  rotateTextUp: { title: r('rotateTextUp') },
  rotateTextDown: { title: r('rotateTextDown') },
  formatCellAlignment: { title: r('formatCellAlignment') },
  leftAlign: {
    title: r('leftAlign'),
    type: 'checkbox',
    iconClass: 'ribbon-button-leftalign',
  },
  centerAlign: {
    title: r('centerAlign'),
    type: 'checkbox',
    iconClass: 'ribbon-button-centeralign',
  },
  rightAlign: {
    title: r('rightAlign'),
    type: 'checkbox',
    iconClass: 'ribbon-button-rightalign',
  },
  decreaseIndent: {
    title: r('decreaseIndent'),
    iconClass: 'ribbon-button-decreaseindent',
  },
  increaseIndent: {
    title: r('increaseIndent'),
    iconClass: 'ribbon-button-increaseindent',
  },
  wrapText: {
    title: r('wrapText'),
    text: r('wrapText'),
    type: 'checkbox',
    iconClass: 'ribbon-button-wraptext',
  },
  mergeCenter: {
    title: r('mergeCenter'),
    text: r('mergeCenter'),
    type: 'RibbonList',
    iconClass: 'ribbon-button-mergecenter',
  },
  mergeCenterButton: {
    title: r('mergeCenter'),
    iconClass: 'ribbon-button-mergecenter',
  },
  mergeAcross: {
    title: r('mergeAcross'),
    iconClass: 'ribbon-control-dropdown-mergeacross',
  },
  mergeCells: {
    title: r('mergeCells'),
    iconClass: 'ribbon-control-dropdown-mergecells',
  },
  unMergeCells: {
    title: r('unMergeCells'),
    iconClass: 'ribbon-control-dropdown-unmergecells',
  },
});
