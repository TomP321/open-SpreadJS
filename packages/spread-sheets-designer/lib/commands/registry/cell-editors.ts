import type { Spec } from './spec.ts';
import { r } from './resources.ts';

export const createCellEditorsSpecs = (): Record<string, Spec> => ({
  cellEditors: {
    title: r('cellEditors'),
    text: r('cellEditors'),
    iconClass: 'ribbon-button-celltype',
    bigButton: true,
  },
  cellType: { title: r('cellType'), iconClass: 'ribbon-button-celltype-large' },
  ribbonButtonButtonCellType: { title: r('ribbonButtonButtonCellType') },
  checkboxCellType: { title: r('checkboxCellType') },
  comboBoxCellType: { title: r('comboBoxCellType') },
  fileUploadCellType: { title: r('fileUploadCellType') },
  hyperlinkCellType: { title: r('hyperlinkCellType') },
  rangeTemplateCellType: { title: r('rangeTemplateCellType') },
  dataObjectCellType: { title: r('dataObjectCellType') },
  diagonalCellType: { title: r('diagonalCellType') },
  checkboxListCellType: { title: r('checkboxListCellType') },
  radioListCellType: { title: r('radioListCellType') },
  buttonListCellType: { title: r('buttonListCellType') },
  clearCellType: { title: r('clearCellType') },
  cellDropdowns: {
    title: r('cellDropdowns'),
    iconClass: 'ribbon-button-celldropdowns',
  },
  calculatorCellType: { title: r('calculatorCellType') },
  colorPickerCellType: { title: r('colorPickerCellType') },
  dateTimePickerCellType: { title: r('dateTimePickerCellType') },
  listCellType: { title: r('listCellType') },
  monthPickerCellType: { title: r('monthPickerCellType') },
  sliderCellType: { title: r('sliderCellType') },
  timePickerCellType: { title: r('timePickerCellType') },
  workflowList: { title: r('workflowList') },
  multiColumnPicker: { title: r('multiColumnPicker') },
  clearCellDropdown: { title: r('clearCellDropdown') },
});
