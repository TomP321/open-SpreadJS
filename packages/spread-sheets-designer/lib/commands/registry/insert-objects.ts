import type { Spec } from './spec.ts';
import { rc } from './resources.ts';

export const createInsertObjectsSpecs = (): Record<string, Spec> => ({
  insertBarCode: {
    text: rc('insertBarCodeText'),
    title: rc('insertBarCode'),
    iconClass: 'ribbon-button-barcode',
    bigButton: true,
    maxWidth: 56.703125,
  },
  sparklineGallery: {
    text: rc('sparklineGalleryText'),
    title: rc('sparklineGallery'),
    iconClass: 'ribbon-insert-sparkline-gallery',
    bigButton: true,
    dropdownMaxWidth: 220,
  },
  insertPicture: {
    text: rc('insertPictureText'),
    title: rc('insertPicture'),
    type: 'dropdown',
    iconClass: 'ribbon-button-picture-big',
    bigButton: true,
    dropdownMaxWidth: 170,
  },
  insertShape: {
    text: rc('insertShapeText'),
    title: rc('insertShape'),
    type: 'dropdown',
    iconClass: 'ribbon-button-shapes',
    bigButton: true,
    dropdownMaxWidth: 190,
  },
  insertCameraShape: {
    text: rc('insertCameraShapeText'),
    title: rc('insertCameraShape'),
    iconClass: 'ribbon-button-camera-shape',
    bigButton: true,
    maxWidth: 54.69,
  },
  insertFormControlShape: {
    text: rc('insertFormControlShapeText'),
    title: rc('insertFormControlShape'),
    type: 'dropdown',
    iconClass: 'ribbon-button-formControl',
    bigButton: true,
    dropdownMaxWidth: 190,
  },
  insertHyperLink: {
    text: rc('insertHyperLinkText'),
    title: rc('insertHyperLink'),
    iconClass: 'ribbon-button-hyperlink',
    bigButton: true,
    maxWidth: 62.015625,
  },
  insertCheckbox: {
    text: rc('insertCheckbox'),
    title: rc('insertCheckbox'),
    iconClass: 'ribbon-button-checkbox-cell-type',
    bigButton: true,
    maxWidth: 66.703125,
  },
  InsertTextBox: {
    text: rc('InsertTextBoxText'),
    title: rc('InsertTextBox'),
    iconClass: 'ribbon-button-insert-textBox',
    bigButton: true,
    maxWidth: 58.03125,
  },
});
