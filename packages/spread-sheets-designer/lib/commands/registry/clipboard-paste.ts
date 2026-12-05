import type { Spec } from './spec.ts';
import { r, rc } from './resources.ts';

export const createClipboardPasteSpecs = (): Record<string, Spec> => ({
  PasteGroup: { title: rc('PasteGroup') },
  PasteValueGroup: { title: rc('PasteValueGroup') },
  OtherPasteGroup: { title: rc('OtherPasteGroup') },
  pasteAll: {
    title: r('pasteAll'),
    text: r('paste'),
    iconClass: 'ribbon-button-paste',
    bigButton: true,
    dropdownMaxWidth: 175,
  },
  /* The trial's other name of the same big Paste button (TASK 75 r5 sweep: `missing-ours`). */
  paste: {
    title: r('pasteAll'),
    text: r('paste'),
    iconClass: 'ribbon-button-paste',
    bigButton: true,
    direction: 'vertical',
  },
  pasteFormulas: {
    title: r('pasteFormulas'),
    text: r('pasteFormulas'),
    iconClass: 'ribbon-button-paste-formula',
  },
  /* The trial's right-click "Paste Formula" command name (TASK 75 r5 sweep: our executor already
   * accepted `pasteFormula`, only the registry entry was missing, so `getCommand` said undefined). */
  pasteFormula: {
    title: rc('pasteFormula'),
    text: rc('pasteFormula'),
    iconClass: 'ribbon-button-paste-formula',
  },
  pasteFormulasAndFormatting: {
    title: r('pasteFormulasAndFormatting'),
    text: r('pasteFormulasAndFormatting'),
    iconClass: 'ribbon-button-paste-formula-formatting',
  },
  pasteFormulaAndNumberFormat: {
    title: rc('pasteFormulaAndNumberFormat'),
    iconClass: 'ribbon-button-paste-formula-numberFormat',
  },
  pasteKeepSourceFormatting: {
    title: rc('pasteKeepSourceFormatting'),
    iconClass: 'ribbon-button-paste-source-format',
  },
  pasteNoBorders: {
    title: rc('pasteNoBorders'),
    iconClass: 'ribbon-button-paste-noBorders',
  },
  pasteColumnWidth: {
    title: rc('pasteColumnWidth'),
    iconClass: 'ribbon-button-paste-column-width',
  },
  pasteTranspose: {
    title: rc('pasteTranspose'),
    iconClass: 'ribbon-button-paste-transpose',
  },
  pasteValues: {
    title: r('pasteValues'),
    text: r('pasteValues'),
    iconClass: 'ribbon-button-paste-values',
  },
  pasteValuesAndFormatting: {
    title: r('pasteValuesAndFormatting'),
    text: r('pasteValuesAndFormatting'),
    iconClass: 'ribbon-button-paste-value-formatting',
  },
  pasteValueAndNumberFormat: {
    title: rc('pasteValueAndNumberFormat'),
    iconClass: 'ribbon-button-paste-value-numberFormat',
  },
  pasteValueAndSourceFormat: {
    title: rc('pasteValueAndSourceFormat'),
    iconClass: 'ribbon-button-paste-values-source-format',
  },
  pasteFormatting: {
    title: r('pasteFormatting'),
    text: r('pasteFormatting'),
    iconClass: 'ribbon-button-formatting',
  },
  pasteLink: { title: rc('pasteLink'), iconClass: 'ribbon-button-paste-link' },
  pasteLinkedPicture: {
    title: rc('pasteLinkedPicture'),
    iconClass: 'ribbon-button-paste-linked-picture',
  },
  openPasteSpecialDialog: { title: rc('openPasteSpecialDialog') },
});
