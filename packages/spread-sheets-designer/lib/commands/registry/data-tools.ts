import type { Spec } from './spec.ts';
import { rc } from './resources.ts';

export const createDataToolsSpecs = (): Record<string, Spec> => ({
  templateDesignMode: {
    text: rc('templateDesignModeText'),
    title: rc('templateDesignMode'),
    type: 'RibbonList',
    iconClass: 'ribbon-button-template',
    bigButton: true,
    dropdownMaxWidth: 220,
  },
  editLinks: {
    text: rc('editLinks'),
    title: rc('editLinks'),
    iconClass: 'ribbon-button-editLinks',
    bigButton: true,
    maxWidth: 64.03125,
  },
  sortAZData: { title: rc('sortAZData'), iconClass: 'ribbon-button-sortAZ' },
  sortZAData: { title: rc('sortZAData'), iconClass: 'ribbon-button-sortZA' },
  customSortData: {
    text: rc('customSortDataText'),
    title: rc('customSortData'),
    iconClass: 'ribbon-button-sort',
    bigButton: true,
    maxWidth: 50,
  },
  setFilterData: {
    text: rc('setFilterData'),
    title: rc('setFilterData'),
    iconClass: 'ribbon-button-filter',
    bigButton: true,
    maxWidth: 50,
  },
  clearFilterData: {
    maxWidth: 66.69,
    text: rc('clearFilterDataText'),
    title: rc('clearFilterData'),
    iconClass: 'ribbon-button-clearfilter',
  },
  reapplyFilterData: {
    maxWidth: 82.03125,
    text: rc('reapplyFilterData'),
    title: rc('reapplyFilterData'),
    iconClass: 'ribbon-button-reapplyfilter',
  },
  textToColumn: {
    text: rc('textToColumn'),
    title: rc('textToColumn'),
    iconClass: 'ribbon-button-textToColumn',
    bigButton: true,
    maxWidth: 70,
  },
});
