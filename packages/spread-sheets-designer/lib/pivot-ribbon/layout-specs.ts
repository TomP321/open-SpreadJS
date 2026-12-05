import type { Spec } from './builders.ts';
import { rc } from './builders.ts';

export const layoutSpecs: Record<string, Spec> = {
  pivotTableReportLayout: {
    text: rc('pivotTableReportLayout'),
    title: rc('pivotTableReportLayout'),
    type: 'dropdown',
    iconClass: 'ribbon-button-pivot-table-report-layout',
    bigButton: true,
    dropdownMaxWidth: 240,
    maxWidth: 62,
  },
  pivotTableReportLayoutShowInCompact: {
    text: rc('pivotTableReportLayoutShowInCompact'),
    title: rc('pivotTableReportLayoutShowInCompact'),
    iconClass: 'ribbon-button-pivot-table-show-compact',
  },
  pivotTableReportLayoutShowInOutline: {
    text: rc('pivotTableReportLayoutShowInOutline'),
    title: rc('pivotTableReportLayoutShowInOutline'),
    iconClass: 'ribbon-button-pivot-table-show-outline',
  },
  pivotTableReportLayoutShowInTabular: {
    text: rc('pivotTableReportLayoutShowInTabular'),
    title: rc('pivotTableReportLayoutShowInTabular'),
    iconClass: 'ribbon-button-pivot-table-show-tabular',
  },
  pivotTableReportLayoutRepeatAllItemLabels: {
    text: rc('pivotTableReportLayoutRepeatAllItemLabels'),
    title: rc('pivotTableReportLayoutRepeatAllItemLabels'),
    iconClass: 'ribbon-button-pivot-table-repeat-all',
  },
  pivotTableReportLayoutNotRepeatAllItemLabels: {
    text: rc('pivotTableReportLayoutNotRepeatAllItemLabels'),
    title: rc('pivotTableReportLayoutNotRepeatAllItemLabels'),
    iconClass: 'ribbon-button-pivot-table-not-repeat',
  },
  pivotTableBlankRows: {
    text: rc('pivotTableBlankRows'),
    title: rc('pivotTableBlankRows'),
    type: 'dropdown',
    iconClass: 'ribbon-button-pivot-table-blank-rows',
    bigButton: true,
    dropdownMaxWidth: 280,
    maxWidth: 62,
  },
  pivotTableInsertBlankRows: {
    text: rc('pivotTableInsertBlankRows'),
    title: rc('pivotTableInsertBlankRows'),
    iconClass: 'ribbon-button-pivot-table-insert-blank-rows',
  },
  pivotTableRemoveBlankRows: {
    text: rc('pivotTableRemoveBlankRows'),
    title: rc('pivotTableRemoveBlankRows'),
    iconClass: 'ribbon-button-pivot-table-remove-blank-rows',
  },
};
