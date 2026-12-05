import type { Spec } from './spec.ts';
import { r } from './resources.ts';

export const createConditionalRulesSpecs = (): Record<string, Spec> => ({
  conditionFormat: {
    title: r('conditionFormat'),
    text: r('conditionFormat'),
    iconClass: 'ribbon-button-conditionalformat',
    bigButton: true,
  },
  highlightCellsRules: {
    title: r('highlightCellsRules'),
    iconClass: 'ribbon-button-highlightcellsrules',
  },
  highlightCellsRulesGreaterThan: {
    title: r('highlightCellsRulesGreaterThan'),
    text: r('highlightCellsRulesGreaterThan'),
    iconClass: 'ribbon-button-hcr-greater',
  },
  highlightCellsRulesLessThan: {
    title: r('highlightCellsRulesLessThan'),
    text: r('highlightCellsRulesLessThan'),
    iconClass: 'ribbon-button-hcr-less',
  },
  highlightCellsRulesBetween: {
    title: r('highlightCellsRulesBetween'),
    text: r('highlightCellsRulesBetween'),
    iconClass: 'ribbon-button-hcr-between',
  },
  highlightCellsRulesEqualTo: {
    title: r('highlightCellsRulesEqualTo'),
    text: r('highlightCellsRulesEqualTo'),
    iconClass: 'ribbon-button-hcr-equal',
  },
  highlightCellsRulesContains: {
    title: r('highlightCellsRulesContains'),
    text: r('highlightCellsRulesContains'),
    iconClass: 'ribbon-button-hcr-text',
  },
  highlightCellsRulesDateOccurring: {
    title: r('highlightCellsRulesDateOccurring'),
    text: r('highlightCellsRulesDateOccurring'),
    iconClass: 'ribbon-button-hcr-date',
  },
  highlightCellsRulesDuplicateValues: {
    title: r('highlightCellsRulesDuplicateValues'),
    text: r('highlightCellsRulesDuplicateValues'),
    iconClass: 'ribbon-button-hcr-duplicate',
  },
  highlightCellsMoreRules: {
    title: r('highlightCellsMoreRules'),
    text: r('highlightCellsMoreRules'),
  },
  topBottomRules: {
    title: r('topBottomRules'),
    iconClass: 'ribbon-button-topbottomrules',
  },
  topBottomRulesTop10: {
    title: r('topBottomRulesTop10'),
    text: r('topBottomRulesTop10'),
    iconClass: 'ribbon-button-tbr-top10',
  },
  topBottomRulesTop10Percent: {
    title: r('topBottomRulesTop10Percent'),
    text: r('topBottomRulesTop10Percent'),
    iconClass: 'ribbon-button-tbr-top10percent',
  },
  topBottomRulesBottom10: {
    title: r('topBottomRulesBottom10'),
    text: r('topBottomRulesBottom10'),
    iconClass: 'ribbon-button-tbr-bottom10',
  },
  topBottomRulesBottom10Percent: {
    title: r('topBottomRulesBottom10Percent'),
    text: r('topBottomRulesBottom10Percent'),
    iconClass: 'ribbon-button-tbr-bottom10percent',
  },
  topBottomRulesAboveAverage: {
    title: r('topBottomRulesAboveAverage'),
    text: r('topBottomRulesAboveAverage'),
    iconClass: 'ribbon-button-tbr-aboveaverage',
  },
  topBottomRulesBelowAverage: {
    title: r('topBottomRulesBelowAverage'),
    text: r('topBottomRulesBelowAverage'),
    iconClass: 'ribbon-button-tbr-belowaverage',
  },
  topBottomRulesMoreRules: {
    title: r('topBottomRulesMoreRules'),
    text: r('topBottomRulesMoreRules'),
  },
});
