import type { Spec } from './spec.ts';
import { rc, rcT } from './resources.ts';

export const createShapeArrangeSpecs = (): Record<string, Spec> => ({
  shapeRotate: {
    text: rc('shapeRotate'),
    title: rc('shapeRotate'),
    type: 'dropdown',
    iconClass: 'ribbon-button-rotate-shape',
    bigButton: true,
    maxWidth: 47,
    dropdownList: [
      { text: rcT('rotateRight90'), value: 'right' },
      { text: rcT('rotateLeft90'), value: 'left' },
    ],
  },
  shapeGroup: {
    text: rc('shapeGroup'),
    title: rc('shapeGroup'),
    iconClass: 'ribbon-button-shape-group',
    bigButton: true,
    maxWidth: 47,
  },
  shapeUnGroup: {
    text: rc('shapeUnGroup'),
    title: rc('shapeUnGroup'),
    iconClass: 'ribbon-button-shape-ungroup',
  },
  shapeAlign: {
    text: rc('shapeAlign'),
    title: rc('shapeAlign'),
    type: 'dropdown',
    iconClass: 'ribbon-thumbnail-shapealign',
    bigButton: true,
    maxWidth: 47,
    dropdownList: [
      { text: rcT('left'), value: 'left' },
      { text: rcT('center'), value: 'center' },
      { text: rcT('right'), value: 'right' },
      { text: rcT('top'), value: 'top' },
      { text: rcT('middle'), value: 'middle' },
      { text: rcT('bottom'), value: 'bottom' },
    ],
  },
  shapeArrange: {
    text: rc('shapeArrange'),
    title: rc('shapeArrange'),
    type: 'dropdown',
    iconClass: 'ribbon-thumbnail-shape-arrange',
    bigButton: true,
    maxWidth: 56.7,
  },
  bringShapeToFront: {
    text: rc('bringShapeToFront'),
    title: rc('bringShapeToFront'),
    iconClass: 'ribbon-button-shape-bring-to-front',
  },
  bringShapeForward: {
    text: rc('bringShapeForward'),
    title: rc('bringShapeForward'),
    iconClass: 'ribbon-button-shape-bring-forward',
    bigButton: true,
    maxWidth: 72,
  },
  sendShapeBackward: {
    text: rc('sendShapeBackward'),
    title: rc('sendShapeBackward'),
    iconClass: 'ribbon-button-shape-send-backward',
    bigButton: true,
    maxWidth: 72,
  },
  sendShapeToBack: {
    text: rc('sendShapeToBack'),
    title: rc('sendShapeToBack'),
    iconClass: 'ribbon-button-shape-send-to-back',
  },
  shapeSize: {
    text: rc('shapeSize'),
    title: rc('shapeSize'),
    type: 'dropdown',
    iconClass: 'ribbon-thumbnail-shapesize',
    bigButton: true,
    maxWidth: 47,
  },
  shapeFormatPane: {
    text: rc('shapeFormatPaneText'),
    title: rc('shapeFormatPane'),
    iconClass: 'ribbon-button-formatPane',
    bigButton: true,
    maxWidth: 56.7,
  },
});
