import type { Spec } from './builders.ts';
import { r } from './builders.ts';

export const tableCommandSpecs: Record<string, Spec> = {
  /* Table Design ---------------------------------------------------------- */
  tableNameLabel: {
    text: r('ribbon.tableDesign.tableName'),
    title: r('ribbon.tableDesign.tableName'),
    type: 'label',
  },
  tableName: {
    title: r('ribbon.tableDesign.tableName'),
    type: 'comboBox',
    comboWidth: 110,
  },
  resizeTable: {
    text: r('ribbon.tableDesign.resizeTable'),
    title: r('ribbon.tableDesign.resizeTable'),
    iconClass: 'ribbon-button-resize-table',
  },
  convertToRange: {
    text: r('ribbon.tableDesign.toRange'),
    title: r('ribbon.tableDesign.toRange'),
    iconClass: 'ribbon-button-converttorange',
  },
  tableAllowAutoExpand: {
    text: r('ribbon.tableDesign.allowAutoExpand'),
    title: r('ribbon.tableDesign.allowAutoExpand'),
    type: 'checkbox',
  },
  tableStyleHeaderRow: {
    text: r('ribbon.tableDesign.headerRow'),
    title: r('ribbon.tableDesign.headerRow'),
    type: 'checkbox',
  },
  tableStyleTotalRow: {
    text: r('ribbon.tableDesign.totalRow'),
    title: r('ribbon.tableDesign.totalRow'),
    type: 'checkbox',
  },
  tableStyleBandedRows: {
    text: r('ribbon.tableDesign.bandedRows'),
    title: r('ribbon.tableDesign.bandedRows'),
    type: 'checkbox',
  },
  tableStyleFirstColumn: {
    text: r('ribbon.tableDesign.firstColumn'),
    title: r('ribbon.tableDesign.firstColumn'),
    type: 'checkbox',
  },
  tableStyleLastColumn: {
    text: r('ribbon.tableDesign.lastColumn'),
    title: r('ribbon.tableDesign.lastColumn'),
    type: 'checkbox',
  },
  tableStyleBandedColumns: {
    text: r('ribbon.tableDesign.bandedColumns'),
    title: r('ribbon.tableDesign.bandedColumns'),
    type: 'checkbox',
  },
  tableStyleResizeHandler: {
    text: r('ribbon.tableDesign.reszieHandler'),
    title: r('ribbon.tableDesign.reszieHandler'),
    type: 'checkbox',
  },
  tableStyleFilterButton: {
    text: r('ribbon.tableDesign.filterButton'),
    title: r('ribbon.tableDesign.filterButton'),
    type: 'checkbox',
  },
  tableStyleTotalRowList: {
    text: r('ribbon.tableDesign.totalRowList'),
    title: r('ribbon.tableDesign.totalRowList'),
    type: 'checkbox',
  },
  tableBindingSourceLabel: {
    text: r('ribbon.tableDesign.tableBindingSource'),
    title: r('ribbon.tableDesign.tableBindingSource'),
    type: 'label',
  },
  /* Trial Table Binding group is 208px wide and its binding input fills 199px
   * (measure2-official.json). */
  tableBindingSource: {
    title: r('ribbon.tableDesign.tableBindingSource'),
    type: 'comboBox',
    comboWidth: 110,
  },
  ConvertToDataTable: {
    text: r('ribbon.tableDesign.convertToDataTable'),
    title: r('ribbon.tableDesign.convertToDataTable'),
    iconClass: 'ribbon-button-convert-to-data-table',
  },
  ConvertFromDataTable: {
    text: r('ribbon.tableDesign.convertFromDataTable'),
    title: r('ribbon.tableDesign.convertFromDataTable'),
    iconClass: 'ribbon-button-convert-from-data-table',
  },
};
