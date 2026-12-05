import type { Spec } from './spec.ts';
import { r, rc } from './resources.ts';

export const createNumberFormatsSpecs = (): Record<string, Spec> => ({
  ribbonNumberFormat: {
    title: r('numberFormat'),
    text: r('general'),
    type: 'comboBox',
    comboWidth: 115,
  },
  formatGeneral: { title: r('general'), text: r('general') },
  numberFormat: { title: r('number'), text: r('number') },
  currencyFormat: { title: r('currency'), text: r('currency') },
  accountingFormat: { title: r('accounting'), text: r('accounting') },
  shortDateFormat: { title: r('shortDate'), text: r('shortDate') },
  longDateformat: { title: r('longDate'), text: r('longDate') },
  timeFormat: { title: r('time'), text: r('time') },
  percentageFormat: { title: r('percentage'), text: r('percentage') },
  fractionFormat: { title: r('fraction'), text: r('fraction') },
  scientificFormat: { title: r('scientific'), text: r('scientific') },
  textFormat: { title: r('text'), text: r('text') },
  formatMore: { title: r('moreNumberFormat'), text: r('moreNumberFormat') },
  formatCells: { title: rc('formatCells'), text: rc('formatCells') },
  formatPercentage: {
    title: r('percentStyle'),
    iconClass: 'ribbon-button-percentstyle',
  },
  formatComma: {
    title: r('commaStyle'),
    iconClass: 'ribbon-button-commastyle',
  },
  increaseDecimal: {
    title: r('increaseDecimal'),
    iconClass: 'ribbon-button-increasedecimal',
  },
  decreaseDecimal: {
    title: r('decreaseDecimal'),
    iconClass: 'ribbon-button-decreasedecimal',
  },
});
