import type { Spec } from './spec.ts';
import { r } from './resources.ts';

export const createCellStylesSpecs = (): Record<string, Spec> => ({
  formatTable2: {
    title: r('formatTableTitle'),
    text: r('formatTableText'),
    iconClass: 'ribbon-button-formattable',
    bigButton: true,
    dropdownMaxWidth: 510,
  },
  formatTableListContent: { title: r('tableStylesList'), type: 'listContent' },
  newTableStyle: { title: r('newTableStyle') },
  clearTableStyle: { title: r('clearTableStyle') },
  cellStyles: {
    title: r('cellStyles'),
    text: r('cellStyles'),
    iconClass: 'ribbon-button-cellstyles',
    bigButton: true,
    dropdownMaxWidth: 634,
  },
  cellStylesListContent: { title: r('cellStylesList'), type: 'listContent' },
  newCellStyle: { title: r('newCellStyle') },
  manageCellState: { title: r('manageCellState') },
  namedCellTemplates: {
    title: r('cellTemplates'),
    text: r('cellTemplates'),
    iconClass: 'ribbon-button-namedcelltemplates',
    bigButton: true,
    dropdownMaxWidth: 634,
  },
  namedCellTemplatesListContent: {
    title: r('namedCellTemplatesListContent'),
    type: 'listContent',
  },
});
