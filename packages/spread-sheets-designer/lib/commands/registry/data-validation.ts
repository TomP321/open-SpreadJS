import type { Spec } from './spec.ts';
import { rc } from './resources.ts';

export const createDataValidationSpecs = (): Record<string, Spec> => ({
  dataValidation: {
    text: rc('dataValidation'),
    title: rc('dataValidation'),
    iconClass: 'gc-ribbon-control-dropdown-datavalidationsmall',
    bigButton: true,
    dropdownMaxWidth: 220,
  },
  // TASK 135: the official's second Data Validation button — same launcher, but only shown
  // while a report sheet is being designed (visibleContext) and guarded by the shared
  // data-validation enable expression.
  dataValidationInReportSheet: {
    title: rc('dataValidationTitle'),
    text: rc('dataValidationText'),
    iconClass: 'gc-ribbon-control-dropdown-datavalidationsmall',
    bigButton: '=ribbonHeight>toolbarHeight',
    direction: '=IF(ribbonHeight<toolbarHeight,"horizontal","vertical")',
    enableContext:
      '!IsActualProtected && AllowDataValidation && !ChartSelected && !ShapeSelected && !FloatingObjectSelected && !pictureSelected && !SlicerSelected && !SelectedOrEditComments',
    visibleContext: 'reportSheetIsDesignModel',
  },
  dropdownDataValidation: {
    text: rc('dropdownDataValidation'),
    title: rc('dropdownDataValidation'),
    iconClass: 'gc-ribbon-control-dropdown-datavalidationsmall',
  },
  circleInvalidDataCommand: {
    text: rc('circleInvalidDataCommand'),
    title: rc('circleInvalidDataCommand'),
  },
  clearInvalidCircles: {
    text: rc('clearInvalidCircles'),
    title: rc('clearInvalidCircles'),
  },
  removeDuplicates: {
    text: rc('removeDuplicates'),
    title: rc('removeDuplicates'),
    iconClass: 'ribbon-button-remove-duplicates',
    bigButton: true,
    maxWidth: 70,
  },
});
