import { DataManager } from '../data/index.ts';
import { clone } from '../primitives.ts';
import { PivotTableTheme } from '../pivot/theme.ts';
import { SlicerStyle, TimelineStyle } from '../features/slicers/styles.ts';
import { mergeOptions, type JsonRecord } from '../serialization.ts';
import workbookDefaults from '../workbook-defaults.json';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function resetWorkbookFromJSON(this: Workbook, json: JsonRecord): void {
  const state = workbookState(this);
  for (const sheet of this.sheets) sheet._attach();
  this.sheets = [];
  state.namedStyles.clear();
  state.names.clear();
  this.namedCellTemplates.clear();
  state.externalRefs.clear();
  state.externalRefs.fromJSON(json.externalReference);
  state.history.clear();
  // Drop the previous scenario state before the imported cell writes reach
  // the capture hook; the JSON's own scenario data is applied at the end.
  this.scenarioManager._fromJSON(undefined, undefined);
  this.name = String(json.name ?? '');
  this.docProps._fromJSON(json.docProps);
  this.sheetTabStyles._fromJSON(json.sheetTabStylesMap);
  this.customTableThemes._fromJSON(json.tableStyles);
  // TASK 46: import the workbook default themes written by toJSON().
  state._defaultThemes = {};
  if (
    json.defaultPivotTableStyle &&
    typeof json.defaultPivotTableStyle === 'object'
  ) {
    const theme = new PivotTableTheme();
    // The serialized style object is passed through to its own decoder.
    theme.fromJSON(json.defaultPivotTableStyle as Record<string, unknown>);
    state._defaultThemes.pivot = theme;
  } else if (typeof json.defaultPivotTableStyle === 'string') {
    // TASK 93: the trial writes the gallery Set As Default as a name string.
    state._defaultThemes.pivot = json.defaultPivotTableStyle;
  }
  if (json.defaultSlicerStyle && typeof json.defaultSlicerStyle === 'object') {
    const style = new SlicerStyle();
    // The serialized style object is passed through to its own decoder.
    style.fromJSON(json.defaultSlicerStyle as Record<string, unknown>);
    state._defaultThemes.slicer = style;
  }
  if (
    json.defaultTimelineStyle &&
    typeof json.defaultTimelineStyle === 'object'
  ) {
    const style = new TimelineStyle();
    // The serialized style object is passed through to its own decoder.
    style.fromJSON(json.defaultTimelineStyle as Record<string, unknown>);
    state._defaultThemes.timeline = style;
  }
  state.defaultTheme = undefined;
  for (const key of Object.keys(this.options)) delete this.options[key];
  Object.assign(this.options, clone(workbookDefaults));
  for (const key of Object.keys(workbookDefaults))
    if (json[key] !== undefined)
      mergeOptions(this.options, { [key]: json[key] });
  state.dataManagerInstance = new DataManager();
}
