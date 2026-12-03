/* Conditional formatting dialogs (the Format > Conditional Format gallery footers
 * and the New/Manage Rules ribbon buttons). Structure measured black-box on the
 * running v19 trial (docs/STATUS.md, TASK 65):
 *  - "New Formatting Rule" — 430 x 390 dialog: a "Select a Rule Type:" list with
 *    the seven rule kinds (24 px rows, same list control as the table-style
 *    dialog), an "Edit the Rule Description:" area that shows the editor of the
 *    selected kind, and the OK/Cancel footer. The Format... button inside the
 *    editors opens the Format Cells dialog through the style bridge, so the draft
 *    lives on the designer and the dialog re-opens with it (one dialog at a time).
 *  - "Conditional Formatting Rules Manager" — the rule list of the active sheet
 *    (`conditionalFormats.getRules()`), one row per rule with a Stop-If-True
 *    checkbox, the rule description, the `applies to` range and a preview swatch;
 *    New Rule.../Edit Rule.../Duplicate/Delete buttons and OK/Cancel.
 * Every widget is our own markup/CSS; only the functional labels of the product
 * contract are reproduced. */
import React from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { CustomCheckbox, CustomSelect, ParkedClipboardEditors, TrialSpinner } from './custom-widgets.tsx';
import { cellStateTypeLabel, CELL_STATE_TYPES, cellStateSwatchCss } from './CellStatesDialogs.tsx';
import { T } from './t.ts';
/** TASK 87: deferred dialog-label placeholder (resolved when the option renders). */
import { uiKey } from '../resolve.ts';

/** The trial's "Select a Rule Type:" rows, in its order. */
export const CF_RULE_TYPES = [
  'Format all cells based on their values',
  'Format only cells that contain',
  'Format only top or bottom ranked values',
  'Format only values that are above or below average',
  'Format only unique or duplicate values',
  'Use a formula to determine which cells to format',
  'Use a state to determine which rows or columns to format',
];

/** What "Format all cells based on their values" can format with (the trial's combo). */
/* TASK 68: the trial's Format style list for "Format all cells based on their
 * values" (measured from the running v19 trial). */
export const CF_VALUE_FORMATS = ['2-Color Scale', '3-Color Scale', 'Data Bar', 'Icon Sets', 'Sparkline'];

/* The dialogs.* resource keys of the operator captions (uiKey cannot derive them:
 * 'equal to' -> `equalTo`, 'greater than or equal to' -> `greaterThanOrEqual`). */
const OPERATOR_KEYS: Record<string, string> = {
  between: 'between', 'not between': 'notBetween', 'equal to': 'equalTo', 'not equal to': 'notEqualTo',
  'greater than': 'greaterThan', 'less than': 'lessThan', 'greater than or equal to': 'greaterThanOrEqual', 'less than or equal to': 'lessThanOrEqual',
};

/** The "cell value" comparison operators of the trial (its combo order). */
export const CF_OPERATORS: { label: string; value: number }[] = [
  { label: 'between', value: 6 }, { label: 'not between', value: 7 },
  { label: 'equal to', value: 0 }, { label: 'not equal to', value: 1 },
  { label: 'greater than', value: 2 }, { label: 'greater than or equal to', value: 3 },
  { label: 'less than', value: 4 }, { label: 'less than or equal to', value: 5 },
];

/** Scale/mini max value types, the trial's combo order (public `ScaleValueType`). */
/* TASK 149 (ex/cf-new-scale max-formula-ok, official battery): 'Formula' needs the explicit
 * `formula2` key — uiKey('Formula') resolves to `dialogs.formula` ("Formula:") and the option text
 * then no longer matches the trial's "Formula". */
export const CF_SCALE_TYPES: { label: string; key?: string; value: number }[] = [
  { label: 'Lowest Value', value: 1 }, { label: 'Highest Value', value: 2 },
  { label: 'Number', value: 0 }, { label: 'Percent', value: 3 },
  { label: 'Percentile', value: 4 }, { label: T('formula2', 'Formula'), key: 'formula2', value: 6 },
];

/* TASK 149 (enum/cf-new combo "Type:" probe on the trial): the Type combo option list is
 * role-dependent — Minimum offers Lowest Value + the four value kinds, Maximum offers Highest
 * Value + the same four, Midpoint only the four value kinds; order: Lowest/Highest Value,
 * Number, Percent, Formula, Percentile. The trial's 3-color default midpoint type is Percentile. */
export const CF_SCALE_TYPE_OPTIONS: Record<'min' | 'mid' | 'max', number[]> = {
  min: [1, 0, 3, 6, 4],
  mid: [0, 3, 6, 4],
  max: [2, 0, 3, 6, 4],
};

/** TASK 146 (cf/conditionFormatNewRule): the colours offered by the scale Color combo
 *  (open set; the trial shows the same classic Excel palette family). */
/* TASK 149 (ex/cf-new-scale 3color/databar-ok, official toJSON): the trial's scale dialog defaults
 * are the classic pure colours — min #F00, mid #FF0, max #080. */
export const SCALE_COLORS = ['#f8696b', '#ffeb84', '#63be7b', '#9bc568', '#638ec6', '#fdba3d', '#ffffff', '#000000'];
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
/** A native `<input type=color>` only accepts 6-digit hex; expand trial tokens like `#F00`. */
const hex6 = (value: string, fallback: string): string => {
  if (!HEX_COLOR.test(value)) return fallback;
  return value.length === 4 ? `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`.toLowerCase() : value.toLowerCase();
};

/** The `IconSetType` families the manager lists by name (public enum, first members). */
export const CF_ICON_SETS: { label: string; value: number }[] = [
  { label: '3 Arrows', value: 0 }, { label: '3 Traffic Lights (Unrimmed)', value: 5 },
  { label: '3 Traffic Lights (Rimmed)', value: 6 }, { label: '3 Signs', value: 7 },
  { label: '3 Symbols', value: 8 }, { label: '4 Arrows', value: 9 },
  { label: '4 Ratings', value: 12 }, { label: '5 Arrows', value: 17 },
  { label: '5 Ratings', value: 20 },
];

/** One rule row of the manager (`sheet.conditionalFormats.getRules()`). */
export interface RuleRow {
  index: number;
  /** The public `RuleType` number of the rule. */
  ruleType: number;
  /** One-line description like the trial's list column. */
  description: string;
  /** A1 text of the rule's ranges. */
  appliesTo: string;
  stopIfTrue: boolean;
  /** The rule's style record (undefined for data bar/scale/icon rules). */
  style?: Record<string, unknown>;
  /** The rule kind key the editors use (to re-open the editor on Edit). */
  kind: string;
}

interface Props { designer: Designer; data: Record<string, unknown>; update: (path: string | undefined, value: unknown) => void }

const L = (props: { children: React.ReactNode; className?: string }): React.ReactElement =>
  <span className={props.className ?? 'gc-dialog-label'}>{props.children}</span>;

/** A New Formatting Rule dropdown: the trial's CustomSelect, kept on the shared
 *  `gc-dialog-select` width classes so the CF grid sizes stay measured-accurate. */
const Sel = (props: { value: unknown; options: { text: string; value: unknown }[]; onChange: (value: unknown) => void; ariaLabel: string; className?: string; swatch?: React.CSSProperties; fieldTabIndex?: number }): React.ReactElement =>
  <CustomSelect className={`gc-dialog-select${props.className ? ` ${props.className}` : ''}`} ariaLabel={props.ariaLabel} value={props.value} options={props.options} onChange={props.onChange} swatchStyle={props.swatch} fieldTabIndex={props.fieldTabIndex} />;

/** The Format Cells... launcher of every editor (round-trips through the draft).
 * TASK 152 (`domp-official.json` cfT1): the trial's row is "Preview:" 46x40 + a 202x42 formatted
 * cell preview + the 80x26 "Format..." button — the same content for all rule types. */
function FormatButton({ designer, style }: { designer: Designer; style?: Record<string, unknown> }): React.ReactElement {
  return (
    <span className="gc-cf-format-row">
      <span className="preview-label">{T('preview', 'Preview:')}</span>
      <span className="gc-cell-states-swatch gc-cf-preview-swatch" style={style ? cellStateSwatchCss(style) : undefined}>{T('aaBbCcYyZz', 'AaBbCcYyZz')}</span>
      <button type="button" className="gc-dialog-secondary gc-cf-format" onClick={() => designer.editConditionalRuleStyle()}>{T('format', 'Format...')}</button>
    </span>
  );
}

/* TASK 152 (`domp-official.json` cfT1/cfDefault): the trial's editable value field is
 * `span.gc-designer-range-select > input.gc-designer-range-select-input (114x16 or 128x16,
 * transparent) + div[role=button].gc-designer-range-select-button (22x22, range-picker glyph)` —
 * the battery keys both by their aria-label, which on the trial falls back to the DIALOG TITLE
 * ("New Formatting Rule"). `title` carries that string here. */
function CfRangeInput({ value, onChange, title, className, disabled }: {
  value: string; onChange: (value: string) => void; title: string; className?: string; disabled?: boolean;
}): React.ReactElement {
  return (
    <span className={`gc-designer-range-select${disabled ? ' gc-designer-range-select-disable' : ''}${className ? ` ${className}` : ''}`}>
      <input className="gc-designer-range-select-input" aria-label={title} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
      <div role="button" tabIndex={-1} className="gc-designer-range-select-button" aria-label={title}>
        <span aria-hidden="true"><svg width="14" height="12" viewBox="0 0 14 12"><rect x="0.5" y="0.5" width="13" height="11" fill="#ffffff" stroke="#666666" /><path d="M0.5 3.5h13M4.5 3.5v8" stroke="#666666" strokeWidth="0.8" fill="none" /></svg></span>
      </div>
    </span>
  );
}

/** TASK 68: the trial's scale editor grid: Minimum/(Midpoint)/Maximum columns
 *  with Type/Value/Color rows and a full-width gradient Preview bar. */
function scaleGrid(columns: ('min' | 'mid' | 'max')[], data: Record<string, unknown>, update: (path: string | undefined, value: unknown) => void): React.ReactElement {
  const titles = { min: T('scaleColumnMin', 'Minimum'), mid: T('scaleColumnMid', 'Midpoint'), max: T('scaleColumnMax', 'Maximum') } as const;
  const defaults = { min: '#F00', mid: '#FF0', max: '#080' } as const;
  const type = (role: 'min' | 'mid' | 'max'): number => Number(data[`${role}Type`] ?? (role === 'min' ? 1 : role === 'max' ? 2 : 4));
  const typeLabel = (role: 'min' | 'mid' | 'max'): string => CF_SCALE_TYPES.find((item) => item.value === type(role))?.label ?? 'Lowest Value';
  const colors = columns.map((role) => (/^#([0-9a-f]{6})$/i.test(String(data[`${role}Color`])) ? String(data[`${role}Color`]) : defaults[role]));
  // TASK 152 (`domp-official.json` cfDefault): the trial places the scale editor with DIALOG-level
  // absolute coordinates (the dialog root is the containing block): Minimum/Maximum titles at
  // (100/290,377), the Type/Value/Color label column at (20,391/421/451) 80x30 rows, each value
  // column at (100/290,394): 150x24 type combo + 154x26 value range-select (128x16 input + 22x22
  // picker) + 150x24 color combo (swatch preview), 6px apart; "Preview" at (20,483) and the
  // 340x25 gradient at (100,486). Three-column scales share the columns at 100/190/290 — the
  // battery (round 6) measures the COMBO boxes at x=100/290, y=394, so the wrapper origin moves
  // 1px up/left (99/289 + top 393) and every control lands on the trial's coordinate.
  const xs = columns.length === 3 ? [99, 189, 289] : [99, 289];
  const title = String(data.dialogTitle ?? 'New Formatting Rule');
  return <div className="gc-cf-scale-editor">
    {columns.map((role, i) => <span key={`t-${role}`} className="gc-cf-scale-title" style={{ left: xs[i] + 1 }}>{titles[role]}</span>)}
    {(['type', 'value', 'color'] as const).map((row, r) => <span key={row} className="gc-cf-scale-label" style={{ top: 391 + r * 30 }}>{row === 'type' ? T('type2', 'Type') : row === 'value' ? T('value2', 'Value') : T('color2', 'Color')}</span>)}
    {columns.map((role, i) => (
      <div key={role} className="gc-cf-scale-col" style={{ left: xs[i] }}>
        {/* TASK 152 round 6: the trial's COLOR combo carries the SAME accessible name "Type:" as
          * the type combo above it (battery keys combobox:Type:,Type:#2,#3,#4) — and the `type2`
          * resource already includes the colon (aria was "Type::"). */}
        <Sel className="gc-cf-scale-select" ariaLabel={T('type2', 'Type')} value={String(type(role))} options={CF_SCALE_TYPES.map((item) => ({ text: T(uiKey(item.label), item.label) || item.label, value: item.value }))} onChange={(next) => update(`${role}Type`, Number(next))} />
        <CfRangeInput title={title} value={String(data[`${role}Value`] ?? '') || `(${typeLabel(role)})`} onChange={(next) => update(`${role}Value`, next)} />
        <Sel className="gc-cf-scale-select gc-cf-scale-color-combo" ariaLabel={T('type2', 'Type')} value={/^#([0-9a-f]{6})$/i.test(String(data[`${role}Color`])) ? String(data[`${role}Color`]) : defaults[role]}
          swatch={{ background: /^#([0-9a-f]{6})$/i.test(String(data[`${role}Color`])) ? String(data[`${role}Color`]) : defaults[role] }}
          options={SCALE_COLORS.map((color) => ({ text: color, value: color }))} onChange={(next) => update(`${role}Color`, String(next))} />
      </div>
    ))}
    <span className="gc-cf-scale-preview-label">{T('scalePreview', 'Preview')}</span>
    <span className="gc-cf-scale-preview" style={{ background: `linear-gradient(90deg, ${colors.join(', ')})` }} />
  </div>;
}

/** The body of the "New Formatting Rule" dialog. */
export function NewFormattingRuleBody({ designer, data, update }: Props): React.ReactElement {
  const type = Math.max(0, Math.min(CF_RULE_TYPES.length - 1, Number(data.type ?? 0)));
  const style = (data.style ?? undefined) as Record<string, unknown> | undefined;
  const valueFormat = String(data.valueFormat ?? 'Style');
  const num = (key: string, fallback: number): number => Number(data[key] ?? fallback);
  const text = (key: string): string => String(data[key] ?? '');
  // TASK 152: the trial's value/formula fields carry the DIALOG TITLE as their accessible name
  // (aria "New Formatting Rule" — the battery keys `input:text:New Formatting Rule`).
  const title = String(data.dialogTitle ?? 'New Formatting Rule');
  const scaleRow = (role: 'min' | 'mid' | 'max', showValue: boolean): React.ReactElement => (
    <div className="gc-cf-scale-row" key={role}>
      <L>{role === 'min' ? 'Min:' : role === 'max' ? 'Max:' : 'Midpoint:'}</L>
      <Sel ariaLabel={`${role} type`} value={String(data[`${role}Type`] ?? (role === 'min' ? 1 : role === 'max' ? 2 : 3))} options={CF_SCALE_TYPES.map((item) => ({ text: T(item.key ?? uiKey(item.label), item.label) || item.label, value: item.value }))} onChange={(next) => update(`${role}Type`, Number(next))} />
      {showValue && <input className="gc-dialog-input gc-cf-scale-value" aria-label={`${role} value`} value={text(`${role}Value`)} onChange={(event) => update(`${role}Value`, event.target.value)} />}
      <input type="color" className="gc-cf-color" aria-label={`${role} color`} value={hex6(String(data[`${role}Color`]), role === 'min' ? '#ff0000' : role === 'max' ? '#008800' : '#ffff00')}
        onChange={(event) => update(`${role}Color`, event.target.value)} />
    </div>
  );
  return (
    <div className="gc-cf-rule-dialog" data-cf-type={type}>
      {/* TASK 152 (`.probe/t152/dom.json`, `batt-official-*`): the trial has no field set here — a
        * plain "Select a Rule Type:" line at (14,45) 436x14, then a 1px-bordered list
        * (`.rule-type-list` 436x228 @14,64) whose `role=listbox` is (dialog−30)x210 with 28px rows
        * on a 30px pitch (2px gap) starting at x=15,y=65; the row ink is #242424, the selected row
        * #ebebeb and a hovered row #f5f5f5 (dark: #ffffff / #383838 / #3d3d3d). Ours had legends
        * instead of the label lines and 24px rows in a padded field set, so every row of the list
        * — and everything under it — sat above the trial's. */}
      <div className="gc-dialog-text gc-cf-types-label">{T('selectARuleType', 'Select a Rule Type:')}</div>
      <div className="gc-cf-rule-types gc-rule-type-list">
        <div className="rule-type-list">
          <div className="gc-designer-list-control gc-list-control-allSelection">
            <div className="gc-cf-rule-type-list gc-list-control-container gc-list-alignment-vertical" role="listbox" aria-label={T('selectARuleType', 'Select a Rule Type:')}>
              {CF_RULE_TYPES.map((label, index) => (
                <div key={label} role="option" tabIndex={0} aria-selected={index === type} data-value={String(index)}
                  aria-label={`►${T(uiKey(label), label) || label}`}
                  className={`gc-cf-rule-type gc-list-control-item${index === type ? ' gc-list-control-selected-item selected' : ''}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => { update('type', index); /* TASK 152 round 6 (battery cfNewRule.types[*]):
                    * clicking ANOTHER rule type re-renders the list and the trial lands on BODY,
                    * while clicking the ALREADY-selected row keeps the row focused (types[0]). */
                    if (index !== type) (document.activeElement as HTMLElement | null)?.blur?.(); }}>
                  <div className="gc-list-control-item-text">►{T(uiKey(label), label) || label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="gc-dialog-text gc-cf-desc-label">{T('editTheRuleDescription', 'Edit the Rule Description:')}</div>
      <div className="gc-cf-rule-desc-wrap">
      <fieldset className="gc-cf-rule-description gc-designer-label-container">
        {/* TASK 152 (domp cfDefault): the trial's description field set opens with a plain TEXT
          * line naming the selected rule kind (dialog y=330) — no legend/fieldset of its own. */}
        <div className="gc-cf-editor-typename">{T(uiKey(CF_RULE_TYPES[type]), CF_RULE_TYPES[type]) || CF_RULE_TYPES[type]}</div>
        {type === 0 && (
          <div className="gc-cf-editor gc-cf-editor-values">
            <div className="gc-cf-line">
              <L>{T('formatStyle', 'Format style:')}</L>
              <Sel className="gc-cf-value-format" ariaLabel={T('formatStyle', 'Format style:')} value={valueFormat} options={CF_VALUE_FORMATS.map((label) => ({ text: T(uiKey(label), label), value: label }))} onChange={(next) => update('valueFormat', String(next))} />
            </div>
            {valueFormat === 'Style' && <FormatButton designer={designer} style={style} />}
            {valueFormat === 'Data Bar' && (
              <div className="gc-cf-bar">
                {scaleRow('min', false)}
                {scaleRow('max', false)}
                <div className="gc-cf-scale-row">
                  <L>{T('color2', 'Color:')}</L>
                  <input type="color" className="gc-cf-color" aria-label={T('barColor', 'Bar color')} value={hex6(text('barColor'), '#638ec6')}
                    onChange={(event) => update('barColor', event.target.value)} />
                </div>
                <label className="gc-cf-check"><input type="checkbox" checked={!!data.showBarOnly} onChange={(event) => update('showBarOnly', event.target.checked)} /> Show Bar Only</label>
              </div>
            )}
            {(valueFormat === '2-Color Scale' || valueFormat === '3-Color Scale') && scaleGrid(valueFormat === '3-Color Scale' ? ['min', 'mid', 'max'] : ['min', 'max'], data, update)}
            {(valueFormat === 'Icon Sets' || valueFormat === 'Icon Set') && (
              <div className="gc-cf-iconset">
                <div className="gc-cf-line">
                  <L>{T('iconStyle', 'Icon Style:')}</L>
                  <Sel ariaLabel="Icon Style" value={String(num('iconSetType', 0))} options={CF_ICON_SETS.map((item) => ({ text: T(uiKey(item.label), item.label) || item.label, value: item.value }))} onChange={(next) => update('iconSetType', Number(next))} />
                </div>
                <label className="gc-cf-check"><input type="checkbox" checked={!!data.showIconOnly} onChange={(event) => update('showIconOnly', event.target.checked)} /> Show Icon Only</label>
              </div>
            )}
            {valueFormat === 'Sparkline' && (
              <div className="gc-cf-sparkline">
                <div className="gc-cf-line">
                  <L>{T('sparkline', 'Sparkline:')}</L>
                  <Sel ariaLabel="Sparkline" value={String(data.sparklineKind ?? 'Line')} options={['Line', 'Column', 'Win/Loss'].map((kind) => ({ text: kind, value: kind }))} onChange={(next) => update('sparklineKind', String(next))} />
                </div>
                <div className="gc-cf-line">
                  <L>{T('color2', 'Color:')}</L>
                  <input type="color" className="gc-cf-color" aria-label={T('sparklineColor', 'Sparkline color')} value={hex6(text('sparklineColor'), '#638ec6')}
                    onChange={(event) => update('sparklineColor', event.target.value)} />
                </div>
              </div>
            )}
          </div>
        )}
        {type === 1 && (
          /* TASK 152 (domp cfT1): trial row at y=341 in the 675px dialog: the "Cell Value" combo is
           * the FIRST combo (aria `type`, 140 wide @20), then the operator combo (aria `operator`,
           * 160 @170), then two value range-selects (140 wide @340/@515, inputs 114x16 + 22x22
           * picker buttons) with a plain "and" label between them (@480). */
          <div className="gc-cf-editor gc-cf-editor-contain">
            <Sel className="gc-cf-type-combo" ariaLabel="type" value={String(num('cellValueType', 1))} options={[{ text: T('cellValue', 'Cell Value'), value: '1' }, { text: T('formula2', 'Formula'), value: '2' }]} onChange={(next) => update('cellValueType', Number(next))} />
            <Sel className="gc-cf-operator-combo" ariaLabel="operator" value={String(num('operator', 6))} options={CF_OPERATORS.map((item) => ({ text: T(OPERATOR_KEYS[item.label] ?? uiKey(item.label), item.label) || item.label, value: item.value }))} onChange={(next) => update('operator', Number(next))} />
            <CfRangeInput className="gc-cf-range1" title={title} value={text('value1')} onChange={(next) => update('value1', next)} />
            {Number(data.operator ?? 6) <= 7 && <>
              <span className="gc-cf-and">{T('and2', 'and')}</span>
              <CfRangeInput className="gc-cf-range2" title={title} value={text('value2')} onChange={(next) => update('value2', next)} />
            </>}
            <fieldset className="gc-designer-labelLine gc-cf-separator"><legend className="gc-designer-labelLine-text">&nbsp;</legend></fieldset>
            <FormatButton designer={designer} style={style} />
          </div>
        )}
        {type === 2 && (
          /* TASK 152 (domp cfT2 / fc battery): combo aria `type` 100 wide @20,346; rank numeric
           * field (trial: transparent 82x23 input + 18x11.5 stacked arrows @211); the trial's
           * "% of selected range" is the shared 16x19 role=checkbox box @239,349.5. */
          <div className="gc-cf-editor gc-cf-editor-rank">
            <Sel className="gc-cf-type-combo gc-cf-rank-combo" ariaLabel="type" value={data.isTop === false ? 'bottom' : 'top'} options={[{ text: 'top', value: 'top' }, { text: 'bottom', value: 'bottom' }]} onChange={(next) => update('isTop', String(next) === 'top')} />
            <TrialSpinner className="gc-cf-rank-spin" ariaLabel={T('rank', 'rank')} value={Number(text('rank') || 10)} min={1} max={1000} onChange={(v) => update('rank', String(v))} />
            <CustomCheckbox className="gc-cf-percent" label="% of selected range" checked={!!data.isPercent} onChange={(v) => update('isPercent', v)} />
            <FormatButton designer={designer} style={style} />
          </div>
        )}
        {type === 3 && (
          /* TASK 152: the trial keeps ONE combo here (aria `type`, 140 wide @20,346). */
          <div className="gc-cf-editor gc-cf-editor-average">
            <Sel className="gc-cf-type-combo" ariaLabel="type" value={String(data.average ?? 'above')} options={[{ text: T('above', 'above'), value: 'above' }, { text: T('below', 'below'), value: 'below' }]} onChange={(next) => update('average', String(next))} />
            <FormatButton designer={designer} style={style} />
          </div>
        )}
        {type === 4 && (
          /* TASK 152: the trial uses aria `type` 140 wide @20,346 (not the caption word). */
          <div className="gc-cf-editor gc-cf-editor-unique">
            <Sel className="gc-cf-type-combo" ariaLabel="type" value={String(data.uniqueOrDuplicate ?? 'duplicate')} options={[{ text: T('duplicate', 'duplicate'), value: 'duplicate' }, { text: T('unique', 'unique'), value: 'unique' }]} onChange={(next) => update('uniqueOrDuplicate', String(next))} />
            <FormatButton designer={designer} style={style} />
          </div>
        )}
        {type === 5 && (
          /* TASK 152 (domp cfT / diff): the trial's formula field is a full-width range-select
           * (input 364x16 @22,351 + 22x22 picker button @386,348), aria = the dialog title. */
          <div className="gc-cf-editor gc-cf-editor-formula">
            <CfRangeInput className="gc-cf-formula" title={title} value={text('formula')} onChange={(next) => update('formula', next)} />
            <FormatButton designer={designer} style={style} />
          </div>
        )}
        {type === 6 && (
          /* TASK 152: the trial exposes the rows/columns combo as aria `direction` 100 wide @20,351
           * and the state picker as a second combo aria `state` 200 wide @140,351. */
          <div className="gc-cf-editor gc-cf-editor-state">
            <Sel className="gc-cf-type-combo gc-cf-direction-combo" ariaLabel="direction" value={String(data.stateScope ?? 'row')} options={[{ text: T('rows2', 'rows'), value: 'row' }, { text: T('columns2', 'columns'), value: 'column' }]} onChange={(next) => update('stateScope', String(next))} />
            <Sel className="gc-cf-state-combo" ariaLabel="state" value={String(data.stateType ?? 16)} options={CELL_STATE_TYPES.map((item) => ({ text: item.label, value: String(item.value) }))} onChange={(next) => update('stateType', String(next))} />
            <FormatButton designer={designer} style={style} />
          </div>
        )}
      </fieldset>
      </div>
      {/* TASK 152: the trial's rule-description list keeps its core clipboard editor parked at the
       * viewport origin (measured 166x36, invisible). */}
      <ParkedClipboardEditors />
    </div>
  );
}

/** The label of a state rule's state, mirroring the trial's column. */
export const cfStateLabel = (state: number): string => cellStateTypeLabel(state);

/** A cell label of the rule grid. The trial draws the whole list (header and rule
 *  rows) on a canvas, so its text is visible but never part of the DOM text; we
 *  reproduce that with CSS generated content — same look, same text exposure. */
function CfLabel({ label }: { label: string }): React.ReactElement {
  return <span className="gc-cf-gen" data-label={label} />;
}

/** The body of the "Conditional Formatting Rules Manager" dialog. */
export function RuleManagerBody({ designer, data, update }: Props): React.ReactElement {
  const rows = (data.rules ?? []) as RuleRow[];
  // The trial lists rules with the highest priority first — newest added at the top.
  const shown = [...rows].reverse();
  const selected = Number(data.selected ?? -1);
  const selectedIndex = shown[selected]?.index ?? selected;
  /* TASK 152 (`.probe/t152/dom.json` + `detail-official-*.json`): the trial's rule toolbar buttons
   * are 96x28 (New Rule... 96, Edit Rule... 92.7, Delete Rule 96.7, Move Up/Down 32) with our
   * counterparty's own glyph at +6,+6 (13.7x16) and the caption at +24.7 (20 tall); the two move
   * buttons carry the glyph only. Icons are our own paths (TASK 151 owns icons.tsx, so they live
   * here next to the dialog that uses them). */
  const toolIcon = (kind: 'add' | 'edit' | 'del' | 'up' | 'down'): React.ReactElement => {
    const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    return (
      <span className="gc-cf-tool-icon" aria-hidden="true">
        <svg width="14" height="16" viewBox="0 0 14 16">
          {kind === 'add' && <><path d="M2 1.5h6.5L12 5v9.5H2z" {...stroke} /><path d="M5.3 8.4h3.4M7 6.7v3.4" {...stroke} /></>}
          {kind === 'edit' && <><path d="M2 13.9h10.5" {...stroke} /><path d="M3 11.2 9.6 4.6l1.8 1.8L4.8 13 3 13.9z" {...stroke} /></>}
          {kind === 'del' && <><path d="M2 1.5h6.5L12 5v9.5H2z" {...stroke} /><path d="M4.6 8.4h4.8" {...stroke} /></>}
          {kind === 'up' && <path d="M8 12.5 2.5 7 8 1.5" transform="rotate(90 8 8)" {...stroke} />}
          {kind === 'down' && <path d="M8 3.5 13.5 9 8 14.5" transform="rotate(90 8 8)" {...stroke} />}
        </svg>
      </span>
    );
  };
  const tool = (label: string, disabled: boolean, onClick: () => void, act: 'add' | 'edit' | 'del' | 'up' | 'down', arrow?: 'up' | 'down'): React.ReactElement => (
    /* TASK 146 (cf/conditionFormatManageRule.disabled Move Up/Down): the trial's toolbar buttons are
     * never disabled elements and never carry aria-disabled — the greyed state is pure CSS. */
    /* TASK 152 (batt kbd cfManager walk OFF div|... OUR button|...): the trial's toolbar buttons
     * are `div[role=button][tabindex=0]`, never <button> elements. */
    <div role="button" tabIndex={0} data-cf-act={act} className={`gc-dialog-secondary gc-cf-tool${arrow ? ' gc-cf-move' : ''}${disabled ? ' disable' : ''}`} onClick={onClick}
      aria-label={arrow ? T(arrow === 'up' ? 'moveUp' : 'moveDown', arrow === 'up' ? 'Move Up' : 'Move Down') : undefined}>
      {arrow ? <span className={`gc-cf-arrow ${arrow}`} aria-hidden="true" /> : <>{toolIcon(act)}<span className="gc-cf-tool-text">{label}</span></>}
    </div>
  );
  return (
    <div className="gc-cf-manager">
      <div className="gc-cf-manager-scope">
        {/* TASK 152 (battery key `combobox:Show formatting rules for:  `): the trial's aria-label
          * carries the label text INCLUDING its trailing space; the field is not a Tab stop there. */}
        <L>{T('showFormattingRulesFor', 'Show formatting rules for:')}</L>
        <Sel ariaLabel={`${T('showFormattingRulesFor', 'Show formatting rules for:')} `} fieldTabIndex={-1} value={String(data.scope ?? 'selection')} options={[{ text: T('currentSelection', 'Current Selection'), value: 'selection' }, { text: T('thisSheet', 'This Sheet'), value: 'sheet' }, ...(() => { const wb = designer.getWorkbook(); const active = wb.getActiveSheet().name(); return Array.from({ length: wb.getSheetCount() }, (_, i) => wb.getSheet(i).name()).filter((n) => n !== active).map((n) => ({ text: `${T('sheetScopePrefix', 'Sheet:')} ${n}`, value: `sheet:${n}` })); })()]} onChange={(next) => designer.refreshConditionalRuleManager(String(next))} />
      </div>
      <div className="gc-cf-manager-toolbar">
        {tool(T('newRule', 'New Rule...'), false, () => designer.newConditionalRule(), 'add')}
        {/* TASK 146 (cf/conditionFormatManageRule.disabled Edit/Delete): the trial renders these
         * toolbar buttons ENABLED even with zero rules; the click is a no-op without a selection. */}
        {tool(T('editRuleEllipsis', 'Edit Rule...'), false, () => { if (selected >= 0) designer.editConditionalRule(selectedIndex); }, 'edit')}
        {tool(T('deleteRule', 'Delete Rule'), false, () => { if (selected >= 0) designer.deleteConditionalRule(selectedIndex); }, 'del')}
        {tool('', selected < 0 || selected === 0, () => { if (selected >= 0) designer.moveConditionalRule(selectedIndex, 1); }, 'up', 'up')}
        {tool('', selected < 0 || selected >= shown.length - 1, () => { if (selected >= 0 && selected < shown.length - 1) designer.moveConditionalRule(selectedIndex, -1); }, 'down', 'down')}
      </div>
      {/* TASK 146 (cf/conditionFormatManageRule ctrl "textarea"): the trial keeps an off-screen
       * cell editor attached to its canvas rule list; ours keeps the same hidden-editing slot. */}
      <textarea className="gc-cf-manager-editor" aria-hidden="true" tabIndex={-1} value="" readOnly />
      <div className="gc-cf-manager-list" role="table" aria-label={T('conditionalFormattingRules', 'Conditional Formatting Rules')}>
        <div className="gc-cf-manager-row gc-cf-manager-head" role="row">
          <span role="columnheader" className="gc-cf-manager-desc"><CfLabel label={T('ruleAppliedInOrderShown', 'Rule (applied in order shown)')} /></span>
          <span role="columnheader" className="gc-cf-manager-format"><CfLabel label={T('format3', 'Format')} /></span>
          <span role="columnheader" className="gc-cf-manager-range"><CfLabel label={T('appliesTo', 'Applies to')} /></span>
          <span role="columnheader" className="gc-cf-manager-stop"><CfLabel label={T('stopIfTrue', 'Stop If True')} /></span>
        </div>
        <div className="gc-cf-manager-body">
          {shown.map((item, index) => (
            <div key={index} role="row" aria-selected={index === selected} tabIndex={0}
              className={`gc-cf-manager-row${index === selected ? ' selected' : ''}`}
              onClick={() => update('selected', index)}>
              <span role="cell" className="gc-cf-manager-desc">{item.description}</span>
              <span role="cell" className="gc-cf-manager-format">
                {item.style
                  ? <span className="gc-cell-states-swatch gc-cf-format-swatch" style={cellStateSwatchCss(item.style)}>{T('aaBbCcYyZz', 'AaBbCcYyZz')}</span>
                  : null}
              </span>
              <span role="cell" className="gc-cf-manager-range">{item.appliesTo}</span>
              <span role="cell" className="gc-cf-manager-stop">
                <span role="checkbox" aria-label={T('stopIfTrue2', 'stop if true')} aria-checked={item.stopIfTrue}
                  className={`gc-cf-stop-box${item.stopIfTrue ? ' checked' : ''}`}
                  onClick={(event) => { event.stopPropagation(); designer.toggleConditionalRuleStop(item.index, !item.stopIfTrue); }} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
