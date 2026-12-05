import type { Spec } from './builders.ts';
import { r } from './builders.ts';

export const sparklineCommandSpecs: Record<string, Spec> = {
  /* Sparkline ------------------------------------------------------------- */
  /* Sparkline tab geometry from `.probe/t74/measure9-official.json` (DOM boxes):
   * Type 50/53/61, Style colour rows 120/107, Group rows 71/84/86 h24 (trial
   * renders them as icon+text horizontal rows, not big buttons). */
  lineSparkline: {
    text: r('ribbon.sparkLineDesign.line'),
    title: r('ribbon.sparkLineDesign.lineTip'),
    iconClass: 'ribbon-button-sparkline-line-type',
    bigButton: true,
    maxWidth: 50,
  },
  columnSparkline: {
    text: r('ribbon.sparkLineDesign.column'),
    title: r('ribbon.sparkLineDesign.columnTip'),
    iconClass: 'ribbon-button-sparkline-column-type',
    bigButton: true,
    maxWidth: 53,
  },
  winLossSparkline: {
    text: r('ribbon.sparkLineDesign.winLoss'),
    title: r('ribbon.sparkLineDesign.winLossTip'),
    iconClass: 'ribbon-button-sparkline-winloss-type',
    bigButton: true,
    maxWidth: 61,
  },
  showHighpoint: {
    text: r('ribbon.sparkLineDesign.highPoint'),
    title: r('ribbon.sparkLineDesign.highPointTip'),
    type: 'checkbox',
  },
  showLowPoint: {
    text: r('ribbon.sparkLineDesign.lowPoint'),
    title: r('ribbon.sparkLineDesign.lowPointTip'),
    type: 'checkbox',
  },
  showNegativePoint: {
    text: r('ribbon.sparkLineDesign.negativePoint'),
    title: r('ribbon.sparkLineDesign.negativePointTip'),
    type: 'checkbox',
  },
  showFirstPoint: {
    text: r('ribbon.sparkLineDesign.firstPoint'),
    title: r('ribbon.sparkLineDesign.firstPointTip'),
    type: 'checkbox',
  },
  showLastPoint: {
    text: r('ribbon.sparkLineDesign.lastPoint'),
    title: r('ribbon.sparkLineDesign.lastPointTip'),
    type: 'checkbox',
  },
  showMarkers: {
    text: r('ribbon.sparkLineDesign.markers'),
    title: r('ribbon.sparkLineDesign.markersTip'),
    type: 'checkbox',
  },
  sparklineColor: {
    text: r('ribbon.sparkLineDesign.sparklineColor'),
    title: r('ribbon.sparkLineDesign.sparklineColor'),
    type: 'colorPicker',
    iconClass: 'sparkline-color-icon',
    maxWidth: 120,
  },
  sparklineMarkerColor: {
    text: r('ribbon.sparkLineDesign.markerColor'),
    title: r('ribbon.sparkLineDesign.markerColor'),
    type: 'colorPicker',
    iconClass: 'ribbon-button-sparkline-marker-color',
    maxWidth: 107,
  },
  /** The trial combo shows the weight as a POINT text (`½ pt`) and is not editable:
   *  the core stores px, the trial displays px × 0.75 (measured: 1 px → `¾ pt`,
   *  picking "1 pt" writes 4/3 px — `.probe/t74/combo28-official.json` + 5188 probe). */
  sparklineWeight: {
    text: r('ribbon.sparkLineDesign.sparklineWeight'),
    title: r('ribbon.sparkLineDesign.sparklineWeight'),
    type: 'comboBox',
    comboWidth: 115,
  },
  sparklineGroup: {
    text: r('ribbon.sparkLineDesign.group'),
    title: r('ribbon.sparkLineDesign.groupTip'),
    iconClass: 'ribbon-button-sparkline-group',
    maxWidth: 71,
  },
  sparklineUnGroup: {
    text: r('ribbon.sparkLineDesign.unGroup'),
    title: r('ribbon.sparkLineDesign.unGroupTip'),
    iconClass: 'ribbon-button-sparkline-ungroup',
    maxWidth: 84,
  },
  /* TASK 151: the Sparkline "Clear" button has its own glyph (red-pink eraser over a blue
     sparkline, official ink 14x14 in the 16px box) — no longer the Home Clear reuse. */
  clearSparkline: {
    text: r('ribbon.sparkLineDesign.clear'),
    title: r('ribbon.sparkLineDesign.clearSparkline'),
    iconClass: 'ribbon-button-sparkline-clear',
    maxWidth: 86,
    type: 'dropdown',
    dropdownMaxWidth: 230,
  },
  clearSelectedSparkline: {
    text: r('ribbon.sparkLineDesign.clearSparkline'),
    title: r('ribbon.sparkLineDesign.clearSparkline'),
    iconClass: 'ribbon-button-sparkline-clear',
  },
  clearSelectedSparklineGroups: {
    text: r('ribbon.sparkLineDesign.clearSparklineGroup'),
    title: r('ribbon.sparkLineDesign.clearSparklineGroup'),
    iconClass: 'ribbon-button-sparkline-clear',
  },
  /* Trial big button: 55×80 ("Settings" in an "Argument" group; the tab appears
   * without activation, like the cell-sparkline tab — 5188 probe Nov 20). */
  formulaSparklineSetting: {
    text: r('ribbon.formulaSparklineDesign.settings'),
    title: r('ribbon.formulaSparklineDesign.settings'),
    iconClass: 'ribbon-button-formula-sparkline-settings',
    bigButton: true,
    maxWidth: 55,
  },
};
