/*
 * TASK 116: the "Select Data Source" dialog (Chart Design ▸ Data ▸ Select Data, and the
 * chart context menu). Structure measured black-box on the running trial
 * (`apps/designer-compare`, `?side=official`): a 706x448 dialog — "Chart data range:" editor
 * with a range-picker button, a centred "Switch Row/Column" button flanked by the trial's two
 * curved arrows, a "Legend Entries (Series)" panel (Add / Edit / Remove + Move Up / Move Down
 * and the series list), a "Horizontal (Category) Axis Labels" panel (Edit + the category list),
 * a "Hidden and Empty Cells" button and OK/Cancel. Add and Edit open a 213x181 sub-dialog
 * ("Add Series" / "Edit Series": Series name + Series yValues), and Hidden and Empty Cells
 * opens "Hidden and Empty Cell Settings" (Show empty cell as: Gaps / Zero / Connect data points
 * with line, Show #N/A as an empty cell, Show data in hidden rows and columns). The series list
 * shows the NAME TEXT of each series (North/South/…), not the reference, like the trial.
 * Everything goes through the public chart API (`dataRange`, `series().add/set/remove`,
 * `switchDataOrientation`, `displayBlanksAs`, `displayNaAsBlank`, `ignoreHidden`).
 */
export { HiddenEmptyCellsBody } from './HiddenEmptyCellsBody.tsx';
export type { SelectDataSeriesDraft } from './select-data-types.ts';
export type { SelectDataDraft } from './select-data-types.ts';
export { refText } from './select-data-references.ts';
export { SelectDataBody } from './SelectDataBody.tsx';
export { selectDataDraft } from './select-data-draft.ts';
export { applySelectData } from './select-data-draft.ts';
