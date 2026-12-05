import type { Spec } from './spec.ts';
import { r } from './resources.ts';

export const createEditingSpecs = (): Record<string, Spec> => ({
  editingAutoSum: {
    title: r('editingAutoSum'),
    text: r('sum'),
    iconClass: 'ribbon-button-autosum',
  },
  // TASK 153: "Sum" is also a dropdown ROW (both AutoSum lists) — it carries the sigma glyph there.
  sum: { title: r('sum'), iconClass: 'ribbon-button-autosum' },
  average: { title: r('average') },
  countNumbers: { title: r('countNumbers') },
  max: { title: r('max') },
  min: { title: r('min') },
  editingFillDown: {
    title: r('editingFillDown'),
    text: r('fill'),
    iconClass: 'ribbon-button-edit-fill',
  },
  // TASK 153: the trial's Fill dropdown rows carry the grey-frame/orange-arrow glyphs.
  down: { title: r('down'), iconClass: 'ribbon-button-fill-down' },
  right: { title: r('right'), iconClass: 'ribbon-button-fill-right' },
  up: { title: r('up'), iconClass: 'ribbon-button-fill-up' },
  left: { title: r('left'), iconClass: 'ribbon-button-fill-left' },
  series: { title: r('series') },
  clear: {
    title: r('clear'),
    text: r('clear'),
    iconClass: 'ribbon-button-edit-clear',
  },
  clearAll: { title: r('clearAll') },
  clearFormat: { title: r('clearFormat') },
  clearContent: { title: r('clearContent') },
  clearComments: { title: r('clearComments') },
  editingSortFilter: {
    title: r('sortFilterTitle'),
    text: r('sortFilterText'),
    iconClass: 'ribbon-button-sortfilter',
    bigButton: true,
  },
  // TASK 153: the trial's Sort & Filter dropdown rows carry the letter/funnel glyphs
  // (measured DPR3 crops: AZ = blue A + orange Z + grey down arrow, funnel #367fc9,
  // clear = funnel + orange X, reapply = pale funnel + pale orange loop).
  sortAZ: { title: r('sortAZ'), iconClass: 'ribbon-button-sortAZ' },
  sortZA: { title: r('sortZA'), iconClass: 'ribbon-button-sortZA' },
  customSortEditing: { title: r('customSortEditing') },
  setFilter: { title: r('setFilter'), iconClass: 'ribbon-button-filter' },
  clearFilter: {
    title: r('clearFilter'),
    iconClass: 'ribbon-button-clearfilter',
  },
  reapplyFilter: {
    title: r('reapplyFilter'),
    iconClass: 'ribbon-button-reapplyfilter',
  },
  editingFind: {
    title: r('editingFind'),
    text: r('find'),
    iconClass: 'ribbon-button-find',
    bigButton: true,
  },
  find: { title: r('find1') },
  replace: { title: r('replace1') },
  goto: { title: r('goto') },
  gotoSpecial: { title: r('gotoSpecial') },
});
