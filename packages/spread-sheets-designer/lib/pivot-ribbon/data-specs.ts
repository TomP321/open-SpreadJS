import type { Spec } from './builders.ts';
import { rc } from './builders.ts';

export const dataSpecs: Record<string, Spec> = {
  pivotFilterConnections: {
    text: rc('pivotFilterConnections'),
    title: rc('pivotFilterConnections'),
    iconClass: 'ribbon-button-pivot-table-filter-connections',
    bigButton: true,
    maxWidth: 70,
  },
  pivotTableGroupSelection: {
    text: rc('pivotTableGroupSelection'),
    title: rc('pivotTableGroupSelection'),
    iconClass: 'ribbon-button-pivot-table-group-selection',
  },
  pivotTableUnGroup: {
    text: rc('pivotTableUnGroup'),
    title: rc('pivotTableUnGroup'),
    iconClass: 'ribbon-button-pivot-table-ungroup',
  },
  pivotTableGroupField: {
    text: rc('pivotTableGroupField'),
    title: rc('pivotTableGroupField'),
    iconClass: 'ribbon-button-pivot-table-group-field',
  },
  pivotRibbonRefresh: {
    text: rc('pivotRibbonRefresh'),
    title: rc('pivotRibbonRefresh'),
    iconClass: 'ribbon-button-pivot-table-refresh',
    bigButton: true,
    maxWidth: 55,
  },
  pivotTableChangeDataSource: {
    text: rc('pivotTableChangeDataSource'),
    title: rc('pivotTableChangeDataSource'),
    iconClass: 'ribbon-button-pivot-table-changeDataSource',
    bigButton: true,
    maxWidth: 70,
  },
  pivotTableClearList: {
    text: rc('pivotTableClearList'),
    title: rc('pivotTableClearList'),
    type: 'dropdown',
    iconClass: 'ribbon-button-pivot-table-clear',
    bigButton: true,
    dropdownMaxWidth: 170,
    maxWidth: 56,
  },
  pivotTableClearAll: {
    text: rc('pivotTableClearAll'),
    title: rc('pivotTableClearAll'),
    iconClass: 'ribbon-button-pivot-table-clear-all',
  },
  pivotTableClearFilters: {
    text: rc('pivotTableClearFilters'),
    title: rc('pivotTableClearFilters'),
  },
  pivotTableMove: {
    text: rc('pivotTableMove'),
    title: rc('pivotTableMove'),
    iconClass: 'ribbon-button-pivot-table-move',
    bigButton: true,
    maxWidth: 70,
  },
};
