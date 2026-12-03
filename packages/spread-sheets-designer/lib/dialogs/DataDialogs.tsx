/* Custom bodies for the Data tab dialogs (Sort, Remove Duplicates, Text to
 * Columns wizard, Subtotal, Data Validation highlight). The visual structure
 * follows the trial's runtime DOM observed as black box; all artwork is our
 * own inline SVG. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import {
  columnLabels, currentRegion, lineLooksLikeHeader, splitRows,
  type Bounds, type SortLevel, type TextColumnFormat, type TextToColumnsData,
} from '../data-engine.ts';
import { CustomCheckbox, CustomRadio, CustomRadioGroup, CustomSelect, ParkedClipboardEditors } from './custom-widgets.tsx';
import { ColorCombo } from './ColorCombo.tsx';
import { T } from './t.ts';
import { resolveText, uiKey } from '../resolve.ts';

/* TASK 122: Sort combo display text follows the loaded language package; the raw
 * option strings stay the internal data values (they feed the sort engine). */
const SORT_LABEL_KEYS: Record<string, string> = {
  Values: 'values', 'Cell Color': 'cellColor', 'Font Color': 'fontColor',
  'A to Z': 'aToZ', 'Z to A': 'zToA', 'On Top': 'onTop', 'On Bottom': 'onBottom',
};
const sortOption = (text: string): { text: string; value: string } => ({ text: T(SORT_LABEL_KEYS[text] ?? uiKey(text), text), value: text });

/* TASK 122: display-only localization of the generated column captions ("Column A"/"ColumnA")
 * of the Sort and Remove Duplicates dialogs; header values are data and stay untouched. */
function columnLabelDisplay(designer: Designer, label: string, tree: 'columnLabelsSpaced' | 'columnLabelsCompact'): string {
  return resolveText(`\${res.${tree}.${uiKey(label)}}`, designer.resources) || label;
}

export interface BodyProps {
  designer: Designer;
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
}

/* ------------------------------------------------------------- artwork -- */

const svg = (path: React.ReactNode, size = 14): React.ReactElement =>
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">{path}</svg>;

const addIcon = svg(<path d="M8 2.5v11M2.5 8h11" fill="none" stroke="currentColor" strokeWidth="1.8" />, 13);
const removeIcon = svg(<path d="M3.5 3.5l9 9m0-9-9 9" fill="none" stroke="currentColor" strokeWidth="1.8" />, 13);
const copyIcon = svg(<><rect x="5.5" y="2.5" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M10.5 13.5h-8v-8" fill="none" stroke="currentColor" strokeWidth="1.4" /></>);
const upIcon = svg(<path d="M8 3l5 6H3z" fill="currentColor" />, 14);
const downIcon = svg(<path d="M8 13L3 7h10z" fill="currentColor" />, 14);
const selectAllIcon = svg(<><rect x="2" y="2" width="5" height="5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M9.5 5l2 2 4-4.5" fill="none" stroke="currentColor" strokeWidth="1.4" /><rect x="2" y="9" width="5" height="5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M9.5 12l2 2 4-4.5" fill="none" stroke="currentColor" strokeWidth="1.4" /></>);
const unselectAllIcon = svg(<><rect x="2" y="2" width="5" height="5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M9.5 3.5l5 5m0-5-5 5" fill="none" stroke="currentColor" strokeWidth="1.3" /><rect x="2" y="9" width="5" height="5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M9.5 10.5l5 5m0-5-5 5" fill="none" stroke="currentColor" strokeWidth="1.3" /></>);

/* helpers shared by bodies */

function boundsFromSelection(designer: Designer): Bounds {
  const sheet = designer.getWorkbook().getActiveSheet();
  const range = sheet.getSelections()[0] ?? { row: sheet.getActiveRowIndex(), col: sheet.getActiveColumnIndex(), rowCount: 1, colCount: 1 };
  return { row: Math.max(0, range.row), col: Math.max(0, range.col), rowCount: range.rowCount < 0 ? sheet.getRowCount() - range.row : Math.max(1, range.rowCount), colCount: range.colCount < 0 ? sheet.getColumnCount() - range.col : Math.max(1, range.colCount) };
}

/** The trial expands a lone cell to its current region; larger selections stay as they are. */
export function effectiveDataRange(sheet: Worksheet, selection: Bounds): Bounds {
  return selection.rowCount === 1 && selection.colCount === 1 ? currentRegion(sheet, selection) : selection;
}

function Combo({ value, options, onChange, className, ariaLabel }: {
  value: unknown; options: { text: string; value: unknown }[]; onChange: (value: unknown) => void; className?: string; ariaLabel?: string;
}): React.ReactElement {
  return <CustomSelect className={`gc-dialog-select${className ? ` ${className}` : ''}`} ariaLabel={ariaLabel} value={value} options={options} onChange={onChange} />;
}

/* ------------------------------------------------------------- sort ---- */

export function SortDialogBody({ designer, data, update }: BodyProps): React.ReactElement {
  const sheet = designer.getWorkbook().getActiveSheet();
  const region = data.region as Bounds;
  const hasHeaders = data.hasHeaders !== false;
  const levels = (data.levels ?? []) as SortLevel[];
  const selected = Number(data.selected ?? 0);
  const labels = useMemo(() => columnLabels(sheet, region, hasHeaders, true), [sheet, region, hasHeaders]);
  const columnIndex = (level: SortLevel): number => level.column;
  const setLevel = (index: number, patch: Partial<SortLevel>): void => {
    const next = levels.map((level, position) => (position === index ? { ...level, ...patch } : level));
    update('levels', next);
  };
  const colorOptions = (level: SortLevel): { text: string; value: unknown }[] => {
    const skip = hasHeaders ? 1 : 0;
    const colors = new Map<string, string>();
    for (let r = region.row + skip; r < region.row + region.rowCount; r++) {
      const style = sheet.getActualStyle?.(r, region.col + columnIndex(level));
      const value = level.sortOn === 'Font Color' ? style?.foreColor : style?.backColor;
      if (typeof value === 'string' && value && value !== 'transparent') colors.set(value.toLowerCase(), value);
    }
    return [{ text: level.sortOn === 'Font Color' ? T('noFontColor', 'No Font Color') : T('noCellColor', 'No Cell Color'), value: '' }, ...[...colors.values()].map((color) => ({ text: color, value: color }))];
  };
  const columnOptions = [{ text: '', value: -1 }, ...labels.map((label, index) => ({ text: columnLabelDisplay(designer, label, 'columnLabelsSpaced'), value: index }))];
  const addLevel = (): void => {
    update('levels', [...levels, { column: -1, sortOn: 'Values', order: 'A to Z', color: '' }]);
    update('selected', levels.length);
  };
  const deleteLevel = (): void => {
    const next = levels.filter((_, index) => index !== selected);
    update('levels', next);
    update('selected', Math.max(0, selected - (selected >= next.length ? 1 : 0)));
  };
  const copyLevel = (): void => {
    const source = levels[selected];
    if (!source) return;
    update('levels', [...levels.slice(0, selected + 1), { ...source }, ...levels.slice(selected + 1)]);
    update('selected', selected + 1);
  };
  const move = (delta: number): void => {
    const target = selected + delta;
    if (!levels[selected] || !levels[target]) return;
    const next = [...levels];
    [next[selected], next[target]] = [next[target]!, next[selected]!];
    update('levels', next);
    update('selected', target);
  };
  return (
    <div className="gc-custom-sort-dialog" data-testid="custom-sort-dialog">
      <div className="gc-custom-sort-toolbar gc-column-set">
        <div className="gc-image-button" role="button" tabIndex={-1} onClick={addLevel}>{addIcon}<span>{T('addLevel', 'Add Level')}</span></div>
        <div tabIndex={-1} className={`gc-image-button${levels.length ? '' : ' disable'}`} role="button" onClick={deleteLevel}>{removeIcon}<span>{T('deleteLevel', 'Delete Level')}</span></div>
        <div tabIndex={-1} className={`gc-image-button${levels.length ? '' : ' disable'}`} role="button" onClick={copyLevel}>{copyIcon}<span>{T('copyLevel', 'Copy Level')}</span></div>
        {/* TASK 107 (trial probe E): the trial's Move Up / Move Down are icon-only toolbar
         * buttons that carry the accessible names "Move Up" and "Move Down". */}
        <div className={`gc-image-button icon-only${selected > 0 ? '' : ' disable'}`} role="button" tabIndex={-1} aria-label={T('moveUp', 'Move Up')} title={T('moveUp', 'Move Up')} onClick={() => move(-1)}>{upIcon}</div>
        <div className={`gc-image-button icon-only${selected >= 0 && selected < levels.length - 1 ? '' : ' disable'}`} role="button" tabIndex={-1} aria-label={T('moveDown', 'Move Down')} title={T('moveDown', 'Move Down')} onClick={() => move(1)}>{downIcon}</div>
        <div className="gc-image-button" role="button" tabIndex={-1} onClick={() => update('optionsOpen', true)}><span>{T('options', 'Options...')}</span></div>
        <span className="gc-custom-sort-header-spacer" />
        <CustomCheckbox label={T('myDataHasHeaders', 'My data has headers')} checked={hasHeaders} onChange={(value) => update('hasHeaders', value)} />
      </div>
      <div className="gc-custom-sort-list">
        <div className="gc-custom-sort-row gc-custom-sort-head"><span>{T('sortBy', 'SortBy')}</span><span>{T('sortOn', 'SortOn')}</span><span>{T('sortOrder', 'SortOrder')}</span></div>
        {levels.map((level, index) => (
          <div key={index} className={`gc-custom-sort-row${index === selected ? ' selected' : ''}`} onClick={() => update('selected', index)}>
            <span className="gc-custom-sort-by">
              <span className="gc-custom-sort-label">{index === 0 ? T('sortByLabel', 'Sort by') : T('thenBy', 'Then by')}</span>
              <CustomSelect className="gc-sort-column" ariaLabel={T('sortByLabel', 'Sort by')} value={level.column} options={columnOptions} onChange={(value) => setLevel(index, { column: Number(value) })} />
            </span>
            <CustomSelect className="gc-sort-on" ariaLabel="SortOn" value={level.sortOn} options={['Values', 'Cell Color', 'Font Color'].map(sortOption)}
              onChange={(sortOn) => setLevel(index, { sortOn: sortOn as SortLevel['sortOn'], order: sortOn === 'Values' ? 'A to Z' : 'On Top', color: '' })} />
            {level.sortOn === 'Values'
              ? <CustomSelect className="gc-sort-order" ariaLabel="SortOrder" value={level.order} options={['A to Z', 'Z to A'].map(sortOption)} onChange={(order) => setLevel(index, { order: String(order) })} />
              : <span className="gc-sort-color-order">
                <CustomSelect className="gc-sort-color" ariaLabel="Color" value={level.color} options={colorOptions(level)} onChange={(color) => setLevel(index, { color: String(color) })} />
                <CustomSelect className="gc-sort-order" ariaLabel="SortOrder" value={level.order} options={['On Top', 'On Bottom'].map(sortOption)} onChange={(order) => setLevel(index, { order: String(order) })} />
              </span>}
          </div>
        ))}
      </div>
      {data.optionsOpen === true && (
        <div className="gc-sort-options-overlay" role="dialog" aria-label={T('sortOptions', 'Sort Options')}>
          <div className="gc-sort-options-dialog">
            <div className="gc-dialog-header"><div className="gc-dialog-title">{T('sortOptions', 'Sort Options')}</div>
              <button className="gc-dialog-close" aria-label="Close" onClick={() => update('optionsOpen', false)}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" /></svg></button></div>
            <fieldset className="gc-dialog-groupbox"><legend>{T('orientation', 'Orientation')}</legend>
              <label className="gc-dialog-radio gc-radio"><input type="radio" name="gc-sort-orientation" checked={data.byRows !== false} onChange={() => update('byRows', true)} /><span>{T('sortTopToBottom', 'Sort top to bottom')}</span></label>
              <label className="gc-dialog-radio gc-radio"><input type="radio" name="gc-sort-orientation" checked={data.byRows === false} onChange={() => update('byRows', false)} /><span>{T('sortLeftToRight', 'Sort left to right')}</span></label>
            </fieldset>
            <div className="gc-dialog-footer">
              <button className="gc-dialog-button gc-dialog-button-primary" onClick={() => update('optionsOpen', false)}>OK</button>
              <button className="gc-dialog-button" onClick={() => update('optionsOpen', false)}>{T('cancel', 'Cancel')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function sortDataFromSelection(designer: Designer, previous?: { levels?: SortLevel[]; hasHeaders?: boolean; byRows?: boolean } | null): DialogData {
  const selection = boundsFromSelection(designer);
  const sheet = designer.getWorkbook().getActiveSheet();
  /* TASK 146 battery (sort-filter/customSortEditing.checked): the trial always sizes the Sort
   * range to the CURRENT REGION around the selection (also for multi-cell selections), so a
   * partial selection (B2:C5 in the A1:C5 block) opens with "My data has headers" checked. */
  const full = currentRegion(sheet, selection);
  /* TASK 149 (probe5-sort, official): with a partial-column selection (B2:C5) the "Sort by"
   * combo offers only the SELECTION's column headers (Q1/Q2) and OK reorders only those
   * columns (column A stays put) — the row span still comes from the current region. */
  /* TASK 149 re-check against TASK 107 probe G: the column clamp applies to MULTI-column
   * selections only — a single-cell (or single-column) selection still expands to the whole
   * current region (task107: C1 opens over A1:C5 as "Column C"). */
  const plain = selection.col >= 0 && selection.row >= 0 && selection.colCount > 1 && selection.rowCount > 0;
  const col = plain ? Math.max(full.col, selection.col) : full.col;
  const right = plain ? Math.min(full.col + full.colCount, selection.col + selection.colCount) : full.col + full.colCount;
  const region: Bounds = { row: full.row, rowCount: full.rowCount, col, colCount: Math.max(1, right - col) };
  /* TASK 107 (trial probe G): a multi-row selection guesses the header line from its own
   * first row. TASK 113 (re-measured, .probe/t113/sort-rule-probe.mjs): with a single-cell
   * selection the trial expands to the current region and keeps "My data has headers" ON
   * only when that region starts ABOVE the selection (B2 in A1:F5 → Q1, checked); a cell
   * that IS the block's first row (C1) opens UNchecked as "Column C". */
  /* TASK 146 battery (sort-filter/customSortEditing.checked "My data has headers"): with a
   * PARTIAL multi-row selection (B2:C5 in the A1:C5 block) the trial still expands to the
   * current region and reads the header from the REGION's first row (checked). TASK 113 rule
   * kept: a selection that IS the block's first row (C1) opens UNchecked as "Column C". */
  const hasHeaders = region.row === selection.row
    ? selection.rowCount > 1 && lineLooksLikeHeader(sheet, region.row, region.col, region.colCount)
    : region.row < selection.row && region.rowCount > 1 && lineLooksLikeHeader(sheet, region.row, region.col, region.colCount);
  // TASK 146 battery + screenshot (.probe/t146/shots/customSortEditing-official.png): the trial
  // opens the Sort dialog with an EMPTY "Sort by" combo (the level exists, no column picked).
  const levels: SortLevel[] = previous?.levels?.length ? previous.levels.map((level) => ({ ...level, column: level.column < region.colCount ? level.column : -1 }))
    : [{ column: -1, sortOn: 'Values', order: 'A to Z', color: '' }];
  return { kind: 'sort', region, hasHeaders, byRows: previous?.byRows !== false, levels, selected: 0, optionsOpen: false };
}

/* ------------------------------------------------- remove duplicates -- */

export function RemoveDuplicatesBody({ designer, data, update }: BodyProps): React.ReactElement {
  const sheet = designer.getWorkbook().getActiveSheet();
  const region = data.region as Bounds;
  const hasHeaders = data.hasHeaders === true;
  const labels = useMemo(() => columnLabels(sheet, region, hasHeaders), [sheet, region, hasHeaders]);
  const checked = data.checked as boolean[];
  const setAll = (value: boolean): void => update('checked', labels.map(() => value));
  const toggle = (index: number): void => update('checked', checked.map((value, position) => (position === index ? !value : value)));
  return (
    <div className="gc-remove-duplicates" data-testid="remove-duplicates-dialog">
      <div className="gc-dialog-text gc-rd-note">{T('toDeleteDuplicateValuesSelectOneOrMoreColumnsThatContainDuplicates', 'To delete duplicate values, select one or more columns that contain duplicates.')}</div>
      <div className="gc-column-set gc-rd-buttons">
        {/* TASK 152 (kbd removeDuplicates walk): the trial's Select All / Unselect All here ARE Tab
         * stops (walk: Select All → Unselect All → rows) — unlike the Sort toolbar (148, -1). */}
        <div className="gc-image-button" role="button" tabIndex={0} onClick={() => setAll(true)}>{selectAllIcon}<span>{T('selectAll', 'Select All')}</span></div>
        <div className="gc-image-button" role="button" tabIndex={0} onClick={() => setAll(false)}>{unselectAllIcon}<span>{T('unselectAll', 'Unselect All')}</span></div>
        <span className="gc-rd-header-spacer" />
        {/* TASK 148 (real-event DOM probe on the trial): both "My data has headers" and the column
         * rows use the shared `div[role=checkbox]` 16x19 box (tabIndex -1) with the label OUTSIDE
         * the role element, rows on a 20px pitch — battery keys `checkbox:ColumnA` on both sides.
         * TASK 152 (kbd walk): the trial's rows are Tab stops — tabStop puts tabindex=0 on the
         * wrapper (the trial's `div.gc-check-box-container[tabindex=0]`), the box keeps -1. */}
        <CustomCheckbox className="gc-rd-header-check" label={T('myDataHasHeaders', 'My data has headers')} checked={hasHeaders} onChange={(value) => update('hasHeaders', value)} tabStop />
      </div>
      <div className="gc-dialog-text">{T('columns', 'Columns')}</div>
      <div className="gc-rd-list">
        {labels.map((label, index) => (
          <CustomCheckbox key={index} className="gc-rd-item" label={columnLabelDisplay(designer, label, 'columnLabelsCompact')} checked={!!checked[index]} onChange={() => toggle(index)} tabStop />
        ))}
      </div>
    </div>
  );
}

export function duplicateDataFromSelection(designer: Designer): DialogData {
  const sheet = designer.getWorkbook().getActiveSheet();
  const region = effectiveDataRange(sheet, boundsFromSelection(designer));
  return { kind: 'dups', region, hasHeaders: false, checked: Array.from({ length: region.colCount }, () => true) };
}

/* TASK 84 R1: the "bare execute de-duplicates immediately" helper from TASK 75 is gone —
 * a live re-probe of the trial showed every `removeDuplicates` execute opens the dialog. */

/* ---------------------------------------------------- text to columns -- */

const DATE_TYPES = ['MDY', 'DMY', 'YMD', 'MY', 'YM', 'MD', 'D', 'M', 'Y'];

/** TASK 152: the wizard's footer buttons live on the template (the trial's footer is a sibling of
 * the dialog content); they change the step AND the trial's step title in one shot. */
export function textToColumnsStep(update: (path: string, value: unknown) => void, step: number): void {
  update('step', step);
  update('dialogTitle', T('textToColumnsWizardStep', 'Convert Text to Columns Wizard - Step {0} of 3').replace('{0}', String(step)));
}

export function TextToColumnsWizard({ designer, data, update }: BodyProps): React.ReactElement {
  const wizard = data as TextToColumnsData & { step: number; selectedColumn: number; advancedOpen?: boolean };
  const step = Number(data.step ?? 1);
  const texts = useMemo(() => readColumnTexts(designer, wizard.region), [data]);
  const fields = useMemo(() => {
    const split = splitRows(wizard, texts);
    const width = split.reduce((max, row) => Math.max(max, row.length), 1);
    return split.map((row) => Array.from({ length: width }, (_, index) => row[index] ?? ''));
  }, [data, texts]);
  const formats = (wizard.formats ?? [{ format: 'General', dateType: 'MDY' }]) as TextColumnFormat[];
  /* TASK 160 (TASK 158 residual; trial probe `.probe/t160/t2c-official-dom.json`): the trial hosts
   * its step-1 preview in an embedded mini-sheet CANVAS too (`text-to-column-step1-preview` is a
   * canvas host — its innerText exposes no preview text nodes), so we paint the same lines
   * (row-number gutter + text at 16 px pitch) on a canvas. */
  const preview1Ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = preview1Ref.current;
    if (!canvas) return;
    paintCanvas(canvas, (ctx) => {
      const cs = getComputedStyle(canvas);
      ctx.font = `${cs.fontSize || '12px'} ${cs.fontFamily || 'Calibri, sans-serif'}`;
      ctx.fillStyle = cs.color;
      ctx.textBaseline = 'top';
      texts.slice(0, 30).forEach((text, index) => {
        const rowNumber = (Number(wizard.region?.row) || 0) + index + 1;
        ctx.textAlign = 'right';
        ctx.fillText(String(rowNumber), 20, index * 16 + 3);
        ctx.textAlign = 'left';
        ctx.fillText(String(text), 28, index * 16 + 3);
      });
    });
  });
  const setFormat = (patch: Partial<TextColumnFormat>): void => {
    const next = formats.map((format, index) => (index === wizard.selectedColumn ? { ...format, ...patch } : format));
    update('formats', next);
  };
  return (
    <div className="gc-text-to-columns" data-testid="text-to-columns-wizard" data-step={step} data-mode={String(data.mode ?? 'Delimited')}>
      {/* TASK 152 (battery T2C step1 controls): the trial hosts the shared cell-clipboard pair
       * (166x36 + 164x34 textareas parked at the viewport origin) in the wizard too. */}
      <ParkedClipboardEditors second />
      <div className="gc-dialog-text gc-t2c-intro">{step === 1
        ? <>{T('theTextWizardHasDeterminedThatYourDataIs', 'The Text Wizard has determined that your data is')} {String(data.mode) === 'Delimited' ? T('delimited', 'Delimited') : T('fixedWidth', 'Fixed width')}.<br />{T('ifThisIsCorrectChooseNextOrChooseTheDataTypeThatBestDescribesYourData', 'If this is correct, choose Next, or choose the data type that best describes your data.')}</>
        : step === 2
          ? <>{T('thisScreenLetsYouSet', 'This screen lets you set')} {String(data.mode) === 'Delimited' ? T('theDelimitersYourDataContains', 'the delimiters your data contains') : T('fieldWidthsColumnBreaks', 'field widths (column breaks)')}.<br />{String(data.mode) === 'Delimited' ? T('youCanSeeHowYourTextIsAffectedInThePreviewBelow', 'You can see how your text is affected in the preview below.') : <>{T('linesSignifyAColumnBreak', 'Lines signify a column break.')}<br />{T('toCREATEABreakLineClickAtTheDesiredPosition', 'To CREATE a break line, click at the desired position.')}<br />{T('toDELETEABreakLineDoubleClickOnTheLine', 'To DELETE a break line, double click on the line.')}<br />{T('toMOVEABreakLineClickAndDragIt', 'To MOVE a break line, click and drag it.')}</>}</>
          : <>{T('thisScreenLetsYouSelectEachColumnAndSetTheDataFormat', 'This screen lets you select each column and set the Data Format.')}</>}</div>
      {step === 1 && <>
        {/* TASK 152 (`.probe/t152/dom.json`, `t2csteps-official.json`, `detail-official-*.json`):
          * the trial's step 1 is a `gc-designer-label-container` field set with the description
          * line "Choose the file type that matches your data." and a two-column set: the radio
          * column (`div[role=radiogroup].gc-radio-group`, native `input.gc-radio-button` 16x14 +
          * label sibling, 24px pitch) at x=30 and the hint column at x=111.7 (text at 136.7).
          * Ours used bare 13x13 inputs with the hint inline, so no row, radio or hint landed
          * where the trial's does — and the radios were not the trial's Tab stops. */}
        <div className="gc-t2c-type-wrap">
          <fieldset className="gc-dialog-groupbox gc-t2c-type gc-designer-label-container"><legend className="gc-designer-label-container-text">{T('originalDataType', 'Original data type')}</legend>
            <div className="gc-dialog-text gc-t2c-desc">{T('chooseTheFileTypeThatMatchesYourData', 'Choose the file type that matches your data.')}</div>
            <div className="gc-column-set gc-t2c-type-cols">
              <div className="gc-t2c-radio-col">
                {/* TASK 152 round 7: the trial wraps step 1's pair in a real radiogroup box
                  * (radiogroup:Delimited 82x48 @30,123) — same widget class as step 3's. */}
                <CustomRadioGroup className="gc-t2c-format-radios">
                  <CustomRadio className="gc-radio" label={T('delimited', 'Delimited')} checked={data.mode === 'Delimited'} onChange={() => update('mode', 'Delimited')} />
                  <CustomRadio className="gc-radio" label={T('fixedWidth', 'Fixed width')} checked={data.mode === 'Fixed width'} onChange={() => update('mode', 'Fixed width')} />
                </CustomRadioGroup>
              </div>
              <div className="gc-t2c-hint-col">
                <div>{T('charactersSuchAsCommasOrTabsSeparateEachField', '-Characters such as commas or tabs separate each field.')}</div>
                <div>{T('fieldsAreAlignedInColumnsWithSpacesBetweenEachField', '-Fields are aligned in columns with spaces between each field.')}</div>
              </div>
            </div>
          </fieldset>
        </div>
        <div className="gc-dialog-text gc-t2c-preview-label">{T('previewOfSelectedData', 'Preview of selected data:')}</div>
        <div className="gc-t2c-preview gc-t2c-step1-preview text-to-column-step1-preview">
          {/* TASK 108 (trial probe): the gutter numbers are the sheet's real row numbers — now
           * painted (TASK 160) instead of DOM text, like the trial's canvas preview. */}
          <canvas ref={preview1Ref} className="gc-t2c-preview-canvas" data-h={109} style={{ width: '100%', height: 109, display: 'block' }} />
        </div>
      </>}
      {step === 2 && String(data.mode) === 'Delimited' && <>
        <div className="gc-t2c-columns">
          {/* TASK 152 round 7 (battery T2C step2a): the trial's delimiter/options rows are the
            * shared role=checkbox 16x19 boxes (keys checkbox:Tab/Semicolon/Comma/Space/Other at
            * x=31, 20px pitch from y=110; "Treat consecutive…" 16x19 @133,94; otherChar 30x24
            * @86,186; Text-qualifier combo 150x24 @232,123) — the native inputs we used keyed as
            * `input:checkbox` 13x13 and never matched. */}
          <fieldset className="gc-dialog-groupbox gc-t2c-delimiters"><legend>{T('delimiters', 'Delimiters')}</legend>
            <CustomCheckbox label={T('tab', 'Tab')} checked={!!wizard.delimiters.tab} onChange={(v) => update('delimiters', { ...wizard.delimiters, tab: v })} />
            <CustomCheckbox label={T('semicolon', 'Semicolon')} checked={!!wizard.delimiters.semicolon} onChange={(v) => update('delimiters', { ...wizard.delimiters, semicolon: v })} />
            <CustomCheckbox label={T('comma', 'Comma')} checked={!!wizard.delimiters.comma} onChange={(v) => update('delimiters', { ...wizard.delimiters, comma: v })} />
            <CustomCheckbox label={T('space', 'Space')} checked={!!wizard.delimiters.space} onChange={(v) => update('delimiters', { ...wizard.delimiters, space: v })} />
            <CustomCheckbox label={T('other', 'Other')} checked={!!wizard.delimiters.other} onChange={(v) => update('delimiters', { ...wizard.delimiters, other: v ? ' ' : '' })} />
            <input className="gc-dialog-input gc-t2c-other" type="text" maxLength={1} aria-label="otherChar" value={String(wizard.delimiters.other ?? '')} onChange={(event) => update('delimiters', { ...wizard.delimiters, other: event.target.value })} />
          </fieldset>
          <div className="gc-t2c-qualifier">
            <CustomCheckbox className="gc-t2c-consecutive" label={T('treatConsecutiveDelimitersAsOne', 'Treat consecutive delimiters as one')} checked={!!wizard.consecutive} onChange={(v) => update('consecutive', v)} />
            <div className="gc-t2c-qualifier-row"><span>{T('textQualifier', 'Text qualifier:')}</span>
              <Combo className="gc-t2c-qualifier-combo" ariaLabel="Text qualifier:" value={wizard.qualifier} options={[{ text: '"', value: '"' }, { text: "'", value: "'" }, { text: T('none2', '(none)'), value: '' }]} onChange={(value) => update('qualifier', String(value))} /></div>
          </div>
        </div>
        <fieldset className="gc-dialog-groupbox gc-t2c-preview-group"><legend>{T('dataPreview', 'Data preview')}</legend>
          <PreviewGrid fields={fields.slice(0, 10)} breaks={undefined} onBreakClick={undefined} /></fieldset>
      </>}
      {step === 2 && String(data.mode) === 'Fixed width' && <>
        <fieldset className="gc-dialog-groupbox gc-t2c-preview-group"><legend>{T('dataPreview', 'Data preview')}</legend>
          <PreviewGrid fields={null} lines={texts.slice(0, 10)} breaks={wizard.breaks ?? []} onBreakClick={(position, remove, replace) => {
            if (replace) { update('breaks', replace); return; }
            const current = [...(wizard.breaks ?? [])];
            if (remove) { update('breaks', current.filter((value) => value !== position)); return; }
            if (!current.includes(position)) current.push(position);
            update('breaks', current.sort((a, b) => a - b));
          }} /></fieldset>
      </>}
      {step === 3 && <>
        {/* TASK 152: the trial's step-3 format column is the same radio group widget
         * (`radiogroup:General@32,93 168x96`, radios 16x14 at x=33, 24px pitch). */}
        <fieldset className="gc-dialog-groupbox gc-t2c-format gc-designer-label-container"><legend className="gc-designer-label-container-text">{T('columnDataFormat', 'Column data format')}</legend>
          <CustomRadioGroup className="gc-t2c-format-radios">
            <CustomRadio className="gc-radio" label={T('general', 'General')} checked={(formats[wizard.selectedColumn] ?? formats[0])?.format === 'General'} onChange={() => setFormat({ format: 'General' })} />
            <CustomRadio className="gc-radio" label={T('text', 'Text')} checked={formats[wizard.selectedColumn]?.format === 'Text'} onChange={() => setFormat({ format: 'Text' })} />
            <span className="gc-t2c-date-row">
              <CustomRadio className="gc-radio" label={T('date', 'Date:')} checked={formats[wizard.selectedColumn]?.format === 'Date'} onChange={() => setFormat({ format: 'Date' })} />
              <Combo className="gc-t2c-date-type" ariaLabel="Date type" value={formats[wizard.selectedColumn]?.dateType ?? 'MDY'} options={DATE_TYPES.map((text) => ({ text, value: text }))} onChange={(value) => setFormat({ dateType: String(value) })} /></span>
            <CustomRadio className="gc-radio" label={T('doNotImportColumnSkip', 'Do not import column (skip)')} checked={formats[wizard.selectedColumn]?.format === 'Skip'} onChange={() => setFormat({ format: 'Skip' })} />
          </CustomRadioGroup>
          <div className="gc-t2c-format-help">&apos;General&apos; converts numeric values to numbers, date values to dates, and all remaining values to text</div>
          <button className="gc-dialog-secondary gc-t2c-advanced" onClick={() => update('advancedOpen', !data.advancedOpen)}>{T('advanced', 'Advanced...')}</button>
        </fieldset>
        {data.advancedOpen === true && <div className="gc-t2c-advanced-panel">
          <label className="gc-dialog-checkbox gc-t2c-advanced-field"><span>{T('thousandsSeparator', 'Thousands separator:')}</span><input className="gc-dialog-input" type="text" maxLength={1} value={String(formats[wizard.selectedColumn]?.thousandsSeparator ?? '')} onChange={(event) => setFormat({ thousandsSeparator: event.target.value })} /></label>
          <label className="gc-dialog-checkbox gc-t2c-advanced-field"><span>{T('decimalSymbol', 'Decimal symbol:')}</span><input className="gc-dialog-input" type="text" maxLength={1} value={String(formats[wizard.selectedColumn]?.decimalSeparator ?? '')} onChange={(event) => setFormat({ decimalSeparator: event.target.value })} /></label>
        </div>}
        <div className="gc-t2c-destination-row"><span>{T('destination', 'Destination')}</span><input className="gc-dialog-input gc-t2c-destination" value={String(wizard.destination)} onChange={(event) => update('destination', event.target.value)} /><span className="gc-t2c-destination-glyph" role="button" onClick={() => update('destination', selectionAddress(designer))} /></div>
        <fieldset className="gc-dialog-groupbox gc-t2c-preview-group"><legend>{T('dataPreview', 'Data preview')}</legend>
          <PreviewGrid fields={fields.slice(0, 10)} formats={formats} selectedColumn={wizard.selectedColumn} onColumnClick={(index) => update('selectedColumn', index)} /></fieldset>
      </>}
      {/* TASK 152: the four wizard buttons moved to the dialog's real footer (the trial's
        * `.gc-designer-dialog-footer` is a SIBLING of the content at y=478 — our body footer sat
        * in the content flow at y=357, so the whole bottom block was 121px high). The step
        * gating (Back disabled on step 1, Next on step 3, green paint on Finish at step 3) lives
        * on the template buttons (`disabledWhen` / `primaryWhen`). */}
    </div>
  );
}

function readColumnTexts(designer: Designer, region: Bounds): string[] {
  const sheet = designer.getWorkbook().getActiveSheet();
  const texts: string[] = [];
  for (let r = 0; r < region.rowCount; r++) {
    const value = sheet.getText ? sheet.getText(region.row + r, region.col) : sheet.getValue(region.row + r, region.col);
    texts.push(String(value ?? ''));
  }
  return texts;
}

function selectionAddress(designer: Designer): string {
  const sheet = designer.getWorkbook().getActiveSheet();
  const range = sheet.getSelections()[0];
  return `=${String.fromCharCode(65 + (range?.col ?? 0))}${(range?.row ?? 0) + 1}`;
}

/*
 * TASK 160 (TASK 158 recorded residual, `.probe/t158/v3-official-ttc-step2.png` re-checked
 * 2026-12-02): the trial paints the whole Text-to-Columns preview — the data grid, the format
 * header row and the fixed-width ruler/lines — inside a CANVAS, so the dialog DOM exposes no
 * preview text nodes. Ours painted the same content as DOM spans. The painting (row height 17,
 * 12 px Calibri grid / 12 px Consolas fixed lines, 1 px #e1e1e1 rules, min column width 90,
 * dark selected header cell) and the click/drag geometry (charWidth 7.2, left inset 8) are kept
 * exactly; they move onto the canvas so DOM-text probes of the dialog compare equal.
 */
export function paintCanvas(canvas: HTMLCanvasElement, draw: (ctx: CanvasRenderingContext2D, dpr: number) => void): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || Number(canvas.getAttribute('data-w')) || 0;
  const h = canvas.clientHeight || Number(canvas.getAttribute('data-h')) || 0;
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  draw(ctx, dpr);
}

function PreviewGrid({ fields, lines, breaks, formats, selectedColumn, onColumnClick, onBreakClick }: {
  fields: string[][] | null; lines?: string[]; breaks?: number[]; formats?: TextColumnFormat[];
  selectedColumn?: number; onColumnClick?: (index: number) => void;
  onBreakClick?: (position: number, remove: boolean, replace?: number[]) => void;
}): React.ReactElement {
  const [drag, setDrag] = useState<number | null>(null);
  const gridRef = useRef<HTMLCanvasElement | null>(null);
  const fixedRef = useRef<HTMLCanvasElement | null>(null);
  if (lines && breaks) {
    // Fixed-width ruler: click adds a break, double-click removes, drag moves.
    const charWidth = 7.2;
    const rowHeight = 17;
    const maxChars = Math.max(24, ...lines.map((line) => line.length));
    const width = Math.ceil(8 + maxChars * charWidth + 8);
    const height = 10 + lines.length * rowHeight;
    const positionAt = (clientX: number, host: DOMRect): number =>
      Math.max(1, Math.round((clientX - host.left - 8) / charWidth));
    const moveBreak = (from: number, to: number): void => {
      const unique = [...new Set(breaks.map((value) => (value === from ? to : value)).filter((value) => value > 0))].sort((a, b) => a - b);
      setDrag(to);
      onBreakClick?.(-1, false, unique);
    };
    useEffect(() => {
      const canvas = fixedRef.current;
      if (!canvas) return;
      paintCanvas(canvas, (ctx) => {
        const ink = getComputedStyle(canvas).color;
        ctx.strokeStyle = '#d1d1d1';
        ctx.lineWidth = 1;
        // ruler baseline + 2-char ticks (the trial shows the same tick rhythm)
        ctx.beginPath(); ctx.moveTo(0, 9.5); ctx.lineTo(width, 9.5); ctx.stroke();
        for (let tick = 0; tick <= Math.ceil(maxChars / 2); tick++) {
          const x = Math.round(8 + tick * 2 * charWidth) + 0.5;
          ctx.beginPath(); ctx.moveTo(x, 5); ctx.lineTo(x, 10); ctx.stroke();
        }
        ctx.strokeStyle = ink;
        for (const position of breaks) {
          const x = Math.round(8 + position * charWidth) + 0.5;
          ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, height); ctx.stroke();
        }
        ctx.font = '12px Consolas, monospace';
        ctx.fillStyle = ink;
        ctx.textBaseline = 'top';
        lines.forEach((line, index) => ctx.fillText(line, 8, 10 + index * rowHeight + 2));
      });
    });
    return (
      <div className="gc-t2c-fixed" data-testid="fixed-width-preview"
        onMouseDown={(event) => {
          const host = event.currentTarget.getBoundingClientRect();
          const position = positionAt(event.clientX, host);
          if (breaks.includes(position)) setDrag(position);
          else onBreakClick?.(position, false);
        }}
        onMouseMove={(event) => {
          if (drag === null) return;
          moveBreak(drag, positionAt(event.clientX, event.currentTarget.getBoundingClientRect()));
        }}
        onMouseUp={() => setDrag(null)}
        onDoubleClick={(event) => {
          const host = event.currentTarget.getBoundingClientRect();
          const position = positionAt(event.clientX, host);
          const hit = breaks.find((value) => Math.abs(value - position) <= 2);
          if (hit !== undefined) onBreakClick?.(hit, true);
        }}>
        <canvas ref={fixedRef} className="gc-t2c-preview-canvas" data-w={width} data-h={height} style={{ width, height, display: 'block' }} />
      </div>
    );
  }
  const grid = fields ?? [];
  const width = grid.reduce((max, row) => Math.max(max, row.length), 0);
  const texts = (formats ? [Array.from({ length: width }, (_, index) => formatName(formats[index] ?? { format: 'General', dateType: 'MDY' }))] : []).concat(grid);
  const height = texts.length * 17;
  useEffect(() => {
    const canvas = gridRef.current;
    if (!canvas) return;
    paintCanvas(canvas, (ctx) => {
      const ink = getComputedStyle(canvas).color;
      ctx.font = '12px Calibri, sans-serif';
      const columnWidths = Array.from({ length: width }, (_, column) => {
        const textWidth = Math.max(...texts.map((row) => ctx.measureText(String(row[column] ?? '')).width), 0);
        return Math.max(90, Math.ceil(textWidth) + 10); // the old DOM cells: min 90 px, 4 px padding + border
      });
      const total = columnWidths.reduce((sum, w) => sum + w, 0);
      texts.forEach((row, rowIndex) => {
        const head = rowIndex === 0 && !!formats;
        let x = 0;
        for (let column = 0; column < width; column++) {
          const cellWidth = columnWidths[column];
          if (head) {
            ctx.fillStyle = selectedColumn === column ? '#242424' : '#fff';
            ctx.fillRect(x, rowIndex * 17, cellWidth, 17);
          }
          ctx.strokeStyle = '#e1e1e1';
          ctx.strokeRect(x + 0.5, rowIndex * 17 + 0.5, cellWidth - 1, 16);
          ctx.fillStyle = head && selectedColumn === column ? '#fff' : ink;
          ctx.textBaseline = 'top';
          ctx.save();
          ctx.beginPath();
          ctx.rect(x + 1, rowIndex * 17 + 1, cellWidth - 2, 15);
          ctx.clip();
          ctx.fillText(String(row[column] ?? ''), x + 5, rowIndex * 17 + 2);
          ctx.restore();
          x += cellWidth;
        }
        void total;
      });
    });
  });
  return (
    <div className="gc-t2c-grid">
      <canvas ref={gridRef} className="gc-t2c-preview-canvas" data-w="100%" data-h={height}
        style={{ width: '100%', height, display: 'block', cursor: onColumnClick ? 'pointer' : undefined }}
        onMouseDown={(event) => {
          if (!onColumnClick) return;
          const canvas = gridRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.font = '12px Calibri, sans-serif';
          const columnWidths = Array.from({ length: width }, (_, column) => {
            const textWidth = Math.max(...texts.map((row) => ctx.measureText(String(row[column] ?? '')).width), 0);
            return Math.max(90, Math.ceil(textWidth) + 10);
          });
          const x = event.clientX - canvas.getBoundingClientRect().left;
          let acc = 0;
          for (let column = 0; column < width; column++) {
            acc += columnWidths[column];
            if (x < acc) { onColumnClick(column); return; }
          }
        }} />
    </div>
  );
}

function formatName(format: TextColumnFormat): string {
  if (format.format === 'Skip') return 'Do Not Import';
  return format.format;
}

export function textToColumnsDataFromSelection(designer: Designer): DialogData {
  const selection = boundsFromSelection(designer);
  // TASK 108 (trial probe): the wizard always opens with "The Text Wizard has determined that
  // your data is Delimited" — the trial does not sniff the text for a delimiter at all.
  const startAddress = `${String.fromCharCode(65 + selection.col)}${selection.row + 1}`;
  const endAddress = `${String.fromCharCode(65 + selection.col + selection.colCount - 1)}${selection.row + selection.rowCount - 1}`;
  return {
    kind: 't2c', step: 1, mode: 'Delimited', region: selection,
    dialogTitle: T('textToColumnsWizardStep', 'Convert Text to Columns Wizard - Step {0} of 3').replace('{0}', '1'),
    delimiters: { tab: true, semicolon: false, comma: false, space: false, other: '' },
    consecutive: false, qualifier: '"', breaks: [] as number[],
    formats: [{ format: 'General', dateType: 'MDY' }] as TextColumnFormat[],
    selectedColumn: 0, destination: selection.rowCount === 1 && selection.colCount === 1 ? `=${startAddress}` : `=${startAddress}:${endAddress}`, advancedOpen: false,
  };
}

/* -------------------------------------------------------- subtotal ---- */

export function SubtotalDialogBody({ designer, data, update }: BodyProps): React.ReactElement {
  const sheet = designer.getWorkbook().getActiveSheet();
  const region = data.region as Bounds;
  const labels = useMemo(() => columnLabels(sheet, region, true), [sheet, region]);
  const groupColumn = Number(data.groupColumn ?? 0);
  const checked = data.checked as boolean[];
  return (
    <div className="gc-subtotal-dialog" data-testid="subtotal-dialog">
      <div className="gc-dialog-text gc-dialog-label">{T('atEachChangeIn', 'At each change in:')}</div>
      <Combo className="gc-subtotal-group" ariaLabel="At each change in:" value={groupColumn} options={labels.map((label, index) => ({ text: label, value: index }))}
        onChange={(value) => {
          const index = Number(value);
          update('groupColumn', index);
          update('checked', labels.map((_, position) => position !== index));
        }} />
      <div className="gc-dialog-text gc-dialog-label">{T('useFunction', 'Use function:')}</div>
      {/* TASK 122: subtotal function names follow the language package (dialogs.sum/count/...); the raw token is the data value. */}
      <Combo className="gc-subtotal-function" ariaLabel="Use function:" value={data.fn ?? 'Sum'} options={['Sum', 'Count', 'Average', 'Max', 'Min', 'Product'].map((text) => ({ text: T(uiKey(text), text), value: text }))} onChange={(value) => update('fn', String(value))} />
      <div className="gc-dialog-text gc-dialog-label">{T('addSubtotalTo', 'Add subtotal to:')}</div>
      <div className="gc-subtotal-columns">
        {labels.map((label, index) => (
          <label key={index} className="gc-dialog-checkbox"><input type="checkbox" checked={!!checked[index]} onChange={(event) => update('checked', checked.map((value, position) => (position === index ? event.target.checked : value)))} /><span>{label}</span></label>
        ))}
      </div>
      <label className="gc-dialog-checkbox"><input type="checkbox" checked={data.replace !== false} onChange={(event) => update('replace', event.target.checked)} /><span>{T('replaceCurrentSubtotals', 'Replace current subtotals')}</span></label>
      <label className="gc-dialog-checkbox"><input type="checkbox" checked={!!data.pageBreak} onChange={(event) => update('pageBreak', event.target.checked)} /><span>{T('pageBreakBetweenGroups', 'Page break between groups')}</span></label>
      <label className="gc-dialog-checkbox"><input type="checkbox" checked={data.summaryBelow !== false} onChange={(event) => update('summaryBelow', event.target.checked)} /><span>{T('summaryBelowData', 'Summary below data')}</span></label>
    </div>
  );
}

export function subtotalDataFromSelection(designer: Designer): DialogData {
  const sheet = designer.getWorkbook().getActiveSheet();
  const region = effectiveDataRange(sheet, boundsFromSelection(designer));
  return {
    kind: 'subtotal', region, groupColumn: 0, fn: 'Sum', replace: true, pageBreak: false, summaryBelow: true,
    // TASK 108 (trial probe, DOM `input.checked` read): the dialog opens with the LAST column
    // of the range checked only (with A1:F5 -> "Total"; with A1:E5 -> "Q4").
    checked: Array.from({ length: region.colCount }, (_unused, index) => index === region.colCount - 1),
  };
}

/* --------------------------------------------- validation highlight -- */

export const HIGHLIGHT_POSITIONS = ['Top Left', 'Top Right', 'Bottom Right', 'Bottom Left', 'Outside Left', 'Outside Right'];
// TASK 149 (it enum, validation/Stile evidenziazione): the trial's Position combo options are dialog
// resources — `?lang=it` translates them (T resolves the `dialogs` subtree).
const HIGHLIGHT_POSITION_KEYS = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft', 'outsideLeft', 'outsideRight'];

export function ValidationHighlightBody({ designer, data, update }: BodyProps): React.ReactElement {
  const type = Number(data.highlightType ?? 0);
  const position = Number(data.highlightPosition ?? 4);
  return (
    <div className="gc-dv-highlight">
      <div className="gc-column-set gc-dv-row"><span className="gc-dialog-text">{T('style2', 'Style:')}</span>
        <Combo className="gc-dv-highlight-type" ariaLabel={T('style2', 'Style:')} value={type} options={[{ text: T('circle', 'Circle'), value: 0 }, { text: T('dogear', 'Dogear'), value: 1 }, { text: T('icon', 'Icon'), value: 2 }]} onChange={(value) => update('highlightType', Number(value))} /></div>
      <div className="gc-column-set gc-dv-row"><span className="gc-dialog-text">{T('color2', 'Color:')}</span>
        {/* TASK 149 (enum/validation Highlight Style ctrl "combobox|Color:"): the trial shows a swatch
         * combo (theme + standard colour gallery), not a native color input. */}
        <ColorCombo width={78} ariaLabel={T('color2', 'Color:')} designer={designer} value={normalizeHex(String(data.highlightColor ?? 'red'))} onChange={(value) => update('highlightColor', String(value))} /></div>
      {type === 2 && <>
        <div className="gc-column-set gc-dv-row"><span className="gc-dialog-text">{T('position', 'Position:')}</span>
          <Combo className="gc-dv-highlight-position" ariaLabel={T('position', 'Position:')} value={position} options={HIGHLIGHT_POSITIONS.map((text, value) => ({ text: T(HIGHLIGHT_POSITION_KEYS[value], text), value }))} onChange={(value) => update('highlightPosition', Number(value))} /></div>
        <div className="gc-column-set gc-dv-row"><span className="gc-dialog-text">{T('icon', 'Icon')}</span>
          <span className="gc-dv-icon-row"><button className="gc-dialog-secondary gc-dv-select-icon" onClick={() => update('iconPickerOpen', true)}>{T('selectIcon', 'Select Icon')}</button></span></div>
      </>}
      {data.iconPickerOpen === true && <IconPicker designer={designer} data={data} update={update} />}
    </div>
  );
}

/** Built-in invalid-data flags; every glyph is drawn by this file. */
export const DV_ICONS: { name: string; path: string }[] = [
  { name: 'cross', path: 'M2 2l20 20M22 2L2 22' },
  { name: 'check', path: 'M4 13l5 6L20 5' },
  { name: 'warning', path: 'M12 2l10 20H2zM12 10v5m0 3v1' },
  { name: 'info', path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5v1m0 3v6' },
  { name: 'stop', path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM6 12h12' },
  { name: 'arrow', path: 'M4 12h14m-5-6 6 6-6 6' },
  { name: 'dot', path: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z' },
  { name: 'star', path: 'm12 3 2.6 5.6 6 .7-4.4 4.1 1.2 5.9L12 16.3 6.6 19.4l1.2-5.9L3.4 9.3l6-.7z' },
];

function IconPicker({ data, update }: BodyProps): React.ReactElement {
  const color = String(data.highlightColor ?? 'red');
  return (
    <div className="gc-dv-icon-overlay">
      <div className="gc-dv-icon-dialog">
        <div className="gc-dialog-header"><div className="gc-dialog-title">{T('selectIcon', 'Select Icon')}</div>
          <button className="gc-dialog-close" aria-label="Close" onClick={() => update('iconPickerOpen', false)}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" /></svg></button></div>
        <div className="gc-dv-icon-grid">
          <span className="gc-dv-icon-item" role="button" onClick={() => { update('highlightImage', ''); update('iconPickerOpen', false); }} title={T('default', 'Default')} />
          {DV_ICONS.map((icon) => (
            <span key={icon.name} role="button" className="gc-dv-icon-item" title={icon.name} onClick={() => { update('highlightImage', iconDataUrl(icon.path, color)); update('iconPickerOpen', false); }}>
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          ))}
        </div>
        {/* TASK 149 (ex/dv-highlight hl-icon-cancel, official): the trial's Select Icon gallery carries no
         * own OK/Cancel button — closing is by picking an icon or the X, and the dialog's Cancel always
         * closes the whole Data Validation dialog. Our footer Cancel used to intercept Cancel clicks. */}
      </div>
    </div>
  );
}

export function iconDataUrl(path: string, color: string): string {
  const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="${path}" fill="none" stroke="${encodeURIComponent(color)}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `data:image/svg+xml;utf8,${svgText.replace(/#/g, '%23')}`;
}

function normalizeHex(value: string): string {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value;
  const named: Record<string, string> = { red: '#ff0000', blue: '#0000ff', green: '#008000', yellow: '#ffff00', black: '#000000', white: '#ffffff' };
  return named[value.toLowerCase()] ?? '#ff0000';
}
