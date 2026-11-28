import React, { useEffect, useRef, useState } from 'react';
import type { DesignerApi as Designer, DialogData } from '../designer-api.js';
import type { IComponentRenderType } from '../types.js';
import { resolveText, getResources, uiKey } from '../resolve.js';
import { FORMAT_CELLS_TEMPLATE } from './templates.js';
import { FormatDialogContent } from './FormatDialog.js';
import { FunctionArgumentsBody, InsertFunctionBody } from './FunctionDialogs.js';
import { GoToBody, GoToSpecialBody, SeriesBody } from './GoToDialogs.js';
import { CellStatesManagerBody, CreateCellStateBody } from './CellStatesDialogs.js';
import { NewFormattingRuleBody, RuleManagerBody } from './ConditionalFormattingDialogs.js';
import { CfQuickRuleBody } from './CfQuickRuleDialog.js';
import { ChangeChartTypeBody, InsertChartBody } from './ChartTypeDialogs.js';
import { HiddenEmptyCellsBody, SelectDataBody } from './SelectDataDialogs.js';
import { NewTableStyleBody, NewPivotStyleBody } from './TableStyleDialogs.js';
import { FormulaSparklineBody } from './FormulaSparklineDialogs.js';
import { BarcodeBody, MoveChartBody, PageHeaderFooter, PageMargins, PageSheetTab, PageSetupPage, RangePickButton, SlicerFieldList } from './InsertDialogs.js';
import { FindOptions, FindOptionsToggle, FindResultsSection } from './FindDialog.js';
import { SettingsBody } from './SettingsDialog.js';
import { BuiltInFileIconsEditor, TabStyleEditor } from './IconStyleEditors.js';
import { RemoveDuplicatesBody, SortDialogBody, SubtotalDialogBody, TextToColumnsWizard, ValidationHighlightBody } from './DataDialogs.js';
import { FieldSettingsBody, InsertPivotTableBody, MovePivotTableBody, PivotTableOptionsBody, PivotGroupingBody, ValueFieldSettingsBody, CalculatedFieldBody, CalculatedItemBody, ReportFilterPagesBody, SolveOrderBody } from '../pivot-dialogs.js';
import { sheetSettingTabs, spreadSettingTabs } from '../settings-model.js';
import { definedNameValue, matchNameFilter, nameFilterLabel, nameFilters, type DefinedNameEntry } from '../defined-names.js';
import { CustomCheckbox, CustomRadio, CustomSelect } from './custom-widgets.js';

/** TASK 87: caption helper for the dialog-host-internal bodies (`dialogs` subtree). */
function dh(designer: { resources: Record<string, unknown> } | undefined, key: string, fallback: string): string {
  return resolveText(`\${res.dialogs.${key}}`, designer?.resources ?? getResources()) || fallback;
}

function getPath(object: Record<string, unknown>, path?: string): unknown {
  if (!path) return undefined;
  let current: unknown = object;
  for (const part of path.split('.')) {
    if (current == null) return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}
function setPath(object: Record<string, unknown>, path: string | undefined, value: unknown): void {
  if (!path) return;
  const parts = path.split('.');
  let current: Record<string, unknown> = object;
  for (const part of parts.slice(0, -1)) {
    const next = current[part];
    if (next == null || typeof next !== 'object') current[part] = {};
    current = current[part] as Record<string, unknown>;
  }
  current[parts[parts.length - 1]!] = value;
}

function interpolate(value: unknown, data: Record<string, unknown>, resources: unknown): string {
  if (value == null) return '';
  let out = resolveText(value, resources);
  out = out.replace(/\{([^}]+)\}/g, (_m, key: string) => {
    const found = getPath(data, key);
    return found == null ? '' : String(found);
  });
  return out;
}

/** TASK 121: the first interactive control inside a dialog body — what the dialog focuses on open. */
const DIALOG_FOCUSABLE_SELECTOR = [
  '.gc-dialog-content input:not([disabled])',
  '.gc-dialog-content textarea:not([disabled])',
  '.gc-dialog-content select:not([disabled])',
  '.gc-dialog-content button:not([disabled])',
  '.gc-dialog-content [tabindex="0"]',
].join(', ');

export function DialogHost({ designer }: { designer: Designer }): React.ReactElement {
  const dialog = designer.dialog!;
  const template = dialog.template;
  const [data, setData] = useState<DialogData>(() => dialog.data);
  const [, setNonce] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  // Adopt data replaced from OUTSIDE the host (the Rules Manager's scope dropdown and `Apply`
  // re-read the live rules via designer.refreshConditionalRuleManager, which assigns a fresh
  // dialog.data object): without this sync the dialog body would keep showing the old snapshot.
  // `hostData` tracks the object WE published, so the write-back below never bounces back.
  const hostData = useRef<DialogData | null>(dialog.data);
  useEffect(() => { if (dialog.data !== hostData.current) setData(dialog.data); }, [dialog.data]);
  useEffect(() => { if (designer.dialog) { designer.dialog.data = data; hostData.current = data; } }, [data, designer]);
  useEffect(() => {
    // Ignore Enter/Escape keydowns that began before this dialog existed: the command
    // palette (and other ribbon triggers) open dialogs synchronously from a keydown, so
    // the same physical key press must not immediately submit the freshly opened dialog.
    const openedAt = performance.now();
    const key = (event: KeyboardEvent): void => {
      if (event.type === 'keydown' && event.timeStamp < openedAt - 1) return;
      if (event.key === 'Escape') designer.closeDialog(dialog.name, false);
      // TASK 121: Enter activates the dialog's DEFAULT button — OK on most dialogs, but
      // "Find Next" on Find (which stays open), so Enter must CLICK the primary footer
      // button instead of always submitting with OK. Enter on a focused button belongs to
      // that control (native click), as does Enter on a list option or in a textarea.
      // (Measured on the trial's Format Cells and Find and Replace dialogs.)
      if (event.key === 'Enter' && !event.defaultPrevented) {
        const enterTarget = event.target;
        if (enterTarget instanceof HTMLElement
          && (enterTarget.tagName === 'BUTTON' || enterTarget.tagName === 'TEXTAREA')) return;
        const dialogRoot = dialogRef.current;
        const primary = dialogRoot?.querySelector<HTMLElement>('.gc-dialog-footer .gc-dialog-button-primary:not([disabled])');
        if (primary) primary.click();
        else designer.closeDialog(dialog.name, true);
      }
    };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); };
  }, [designer, dialog.name]);
  // TASK 121: every list option and radio cell of a dialog body is a keyboard stop (the trial's
  // Format Cells category list does exactly this); widgets that already manage their own keyboard
  // model (CustomSelect, the Name Manager filter) carry a tabIndex and are skipped. Runs before
  // the initial-focus effect below so a freshly opened dialog can land on an option.
  useEffect(() => {
    const root = dialogRef.current;
    if (!root) return;
    for (const el of root.querySelectorAll<HTMLElement>('[role=option]:not([tabindex]), [role=radio]:not([tabindex])')) {
      if (el.closest('.gc-custom-select, .gc-name-filter-select')) continue;
      el.tabIndex = 0;
    }
  });
  // TASK 121: initial focus + focus restoration, as the trial does it: opening a dialog moves
  // focus into its body (Format Cells → the selected category item, Find → the "Find what"
  // input); closing returns focus to what had it before (the grid or the ribbon).
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const root = dialogRef.current;
    // Prefer a body control over the dialog's own tab strip (the trial lands on the selected
    // category / the checked radio / the Find input, not on a tab); if only the strip is
    // focusable, use it. A SELECTED option or CHECKED radio wins over the plain first stop —
    // the trial opens Format Cells on "General" and Go To Special on the checked radio.
    const stops = root ? [...root.querySelectorAll<HTMLElement>(DIALOG_FOCUSABLE_SELECTOR)].filter((el) => !el.matches('[role=tab]')) : [];
    const first = stops.find((el) => el.matches('[role=option][aria-selected="true"], [role=radio][aria-checked="true"]')) ?? stops[0] ?? (root ? root.querySelector<HTMLElement>('[role=tab]') : null);
    (first ?? root?.querySelector<HTMLElement>('.gc-dialog-footer .gc-dialog-button-primary'))?.focus();
    return () => {
      if (previous && previous.isConnected && document.contains(previous)) previous.focus();
    };
  }, [dialog.name]);
  // TASK 121: dialog-wide arrow/Space keyboard model for those option/radio rows: arrows move
  // the caret (and the selection, as in the trial's single-selection lists), Space activates.
  // Enter deliberately bubbles: DialogHost's document handler submits the dialog's default
  // button, which is what Enter on a list row does on the trial.
  // Selection follows the caret in single-selection lists; in multi-selection ones (Unhide
  // sheets) the arrows must not throw away the selection, so the click carries Ctrl.
  const activateRow = (el: HTMLElement): void => {
    if (el.closest('[aria-multiselectable="true"]')) el.dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }));
    else el.click();
  };
  const onDialogKeyDown = (event: React.KeyboardEvent): void => {
    const target = event.target as HTMLElement;
    if (!target.matches('[role=option], [role=radio]')) return;
    if (target.closest('.gc-custom-select, .gc-name-filter-select')) return;
    const role = target.getAttribute('role');
    const siblings = target.parentElement ? Array.from(target.parentElement.children).filter((sibling) => sibling.getAttribute('role') === role) : [];
    const at = siblings.indexOf(target);
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'ArrowRight' || event.key === 'ArrowLeft') && siblings.length > 1) {
      const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
      if (role === 'radio' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) return; // grids with own handler
      event.preventDefault(); event.stopPropagation();
      const next = siblings[Math.max(0, Math.min(siblings.length - 1, at + (forward ? 1 : -1)))] as HTMLElement;
      next.focus();
      activateRow(next);
    }
    else if (event.key === ' ') {
      event.preventDefault(); event.stopPropagation();
      activateRow(target);
    }
  };
  const update = (path: string | undefined, value: unknown): void => {
    if (!path) return;
    setData((previous) => {
      const next = { ...previous };
      setPath(next, path, value);
      return next;
    });
  };
  const ctx = { designer, data, update, rerender: () => setNonce((n) => n + 1) };
  const allButtons = template.buttons ?? [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ];
  // `visibleWhen`/`primaryWhenTab` make the footer follow the dialog's active tab (Find and Replace).
  const activeTab = data.activeTab == null ? undefined : String(data.activeTab);
  const buttons = allButtons.filter((button) => !button.visibleWhen || button.visibleWhen === activeTab);
  return (
    <div className="gc-designer-dialog-overlay" data-template={dialog.name} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) designer.closeDialog(dialog.name, false); }}>
      {/* TASK 70: the aria-label follows the same dynamic title as the header, so dialogs whose
        * title changes at runtime (Text to Columns: "... Wizard - Step 2 of 3") expose it too. */}
      {/* TASK 111: the active tab is exposed so a tabbed dialog can size itself per tab
        * (the trial's Find and Replace dialog grows to 527 x 241 on the Replace tab). */}
      {/* TASK 130 (official AX diff): the trial dialogs expose role=dialog + aria-label only — no
          aria-modal and no aria-labelledby — so we match that exactly. */}
      <div ref={dialogRef} onKeyDown={onDialogKeyDown} className="gc-designer-dialog gc-dialog" role="dialog" aria-label={String(data.dialogTitle ?? resolveText(template.title ?? dialog.name, designer.resources) ?? dialog.name)} data-template={dialog.name} data-active-tab={activeTab}>
        <div className="gc-dialog-header">
          <div className="gc-dialog-title">{String(data.dialogTitle ?? resolveText(template.title ?? dialog.name, designer.resources))}</div>
          <button className="gc-dialog-close" aria-label={resolveText('${res.close}', designer.resources) || 'Close'} onClick={() => designer.closeDialog(dialog.name, false)}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" /></svg></button>
        </div>
        <div className="gc-dialog-content">
          {dialog.name === FORMAT_CELLS_TEMPLATE
            ? <FormatDialogContent designer={designer} data={data} update={update} />
            : template.content.map((component, index) => (
              <ComponentRenderer key={index} component={component} data={data} ctx={ctx} update={update} />
            ))}
        </div>
        {!template.hideFooter && <div className="gc-dialog-footer">
          {buttons.map((button, index) => (
            <button
              key={index}
              aria-label={resolveText(button.text, designer.resources)}
              className={`gc-dialog-button${button.buttonType === 'Ok' || (button.primaryWhenTab !== undefined && (Array.isArray(button.primaryWhenTab) ? button.primaryWhenTab.includes(activeTab ?? '') : button.primaryWhenTab === activeTab)) ? ' gc-dialog-button-primary' : ''}${button.className ? ` ${button.className}` : ''}`}
              disabled={button.disabled}
              onClick={() => {
                let close = button.closeAfterClick !== false;
                try {
                  const result = button.click?.({ ...ctx, button });
                  if (result === false) close = false;
                } catch (error) { console.error(error); }
                if (button.buttonType === 'Ok') designer.closeDialog(dialog.name, true);
                else if (button.buttonType === 'Cancel') designer.closeDialog(dialog.name, false);
                else if (close) designer.invalidate();
              }}
            >
              {resolveText(button.text, designer.resources)}
            </button>
          ))}
        </div>}
      </div>
    </div>
  );
}

function ComponentRenderer({ component, data, ctx, update }: {
  component: IComponentRenderType;
  data: DialogData;
  ctx: DialogContext;
  update: (path: string | undefined, value: unknown) => void;
}): React.ReactElement | null {
  const resources = ctx.designer.resources;
  const value = getPath(data, component.bindingPath);
  const set = (next: unknown): void => update(component.bindingPath, next);
  const cls = component.className ? ` ${component.className}` : '';
  switch (component.type) {
    case 'TextBlock':
      return <div className={`gc-dialog-text${cls}`}>{interpolate(component.text, data, resources)}</div>;
    case 'LabelLine':
      return <div className={`gc-dialog-label-line${cls}`}><span /></div>;
    case 'ColumnSet':
      return <div className={`gc-dialog-column-set${cls}`}>{component.children?.map((child, index) => <ComponentRenderer key={index} component={child} data={data} ctx={ctx} update={update} />)}</div>;
    case 'FlexContainer':
    case 'Container':
      return <div className={`gc-dialog-container${cls}`}>{component.children?.length ? component.children.map((child, index) => <ComponentRenderer key={index} component={child} data={data} ctx={ctx} update={update} />) : interpolate(component.text, data, resources)}</div>;
    case 'GroupBox':
      return <fieldset className={`gc-dialog-groupbox${cls}`}><legend>{interpolate(component.text, data, resources)}</legend>{component.children?.map((child, index) => <ComponentRenderer key={index} component={child} data={data} ctx={ctx} update={update} />)}</fieldset>;
    case 'Column':
      return <div className={`gc-dialog-column${cls}`} style={component.width ? { width: String(component.width) } : undefined}>{component.children?.map((child, index) => <ComponentRenderer key={index} component={child} data={data} ctx={ctx} update={update} />)}</div>;
    case 'TextEditor':
      // TASK 87: with no explicit placeholder the aria falls back to `dialogs.<uiKey(binding)>`.
      return <input className={`gc-dialog-input${cls}`} type={component.bindingPath === 'password' ? 'password' : 'text'} value={String(value ?? '')} onChange={(event) => set(event.target.value)} aria-label={component.placeholder ? interpolate(component.placeholder, data, resources) : resolveText(`\${res.dialogs.${uiKey(String(component.bindingPath ?? ''))}}`, resources) || String(component.bindingPath ?? '')} />;
    case 'TextArea':
      return <textarea className={`gc-dialog-input gc-dialog-textarea${cls}`} aria-label={component.placeholder ? interpolate(component.placeholder, data, resources) : undefined} value={String(value ?? '')} onChange={(event) => set(event.target.value)} />;
    case 'NumberEditor':
      return <input className={`gc-dialog-input gc-dialog-number${cls}`} type="number" value={Number(value ?? 0)} onChange={(event) => set(event.target.value === '' ? 0 : Number(event.target.value))} />;
    case 'ComboBox': {
      const items = ((component.itemsPath ? getPath(data, String(component.itemsPath)) : component.items) as ListItem[] ?? []);
      // TASK 87: item captions may be `${res.…}` placeholders so a language package translates them.
      const options = items.map((item) => ({ text: resolveText(String(item.text ?? item.value ?? ''), resources), value: item.value }));
      return <CustomSelect className={`gc-dialog-select${cls}`} ariaLabel={component.bindingPath ? resolveText(`\${res.dialogs.${uiKey(String(component.bindingPath))}}`, resources) || String(component.bindingPath) : ''} value={value} options={options} onChange={(next) => set(convertOption(items, String(next)))} />;
    }
    case 'CheckBox':
      return <CustomCheckbox className={cls.trim()} checked={!!value} onChange={(next) => set(next)} label={interpolate(component.text, data, resources)} />;
    case 'Radio':
      // With `value` the whole group shares one bindingPath, so the options are mutually exclusive.
      return <CustomRadio className={cls.trim()} checked={component.value === undefined ? !!value : String(value) === String(component.value)} onChange={() => set(component.value === undefined ? true : component.value)} label={interpolate(component.text, data, resources)} />;
    case 'ColorPicker':
      return (
        <span className={`gc-dialog-color${cls}`}>
          <input type="color" value={normalizeColor(String(value ?? '#ffffff'))} onChange={(event) => set(event.target.value)} />
          <input className="gc-dialog-input" value={String(value ?? '')} onChange={(event) => set(event.target.value)} />
        </span>
      );
    case 'Button':
      return <button className={`gc-dialog-secondary${cls}`} onClick={() => { if (component.command) update(component.bindingPath, String(component.command)); }}>{interpolate(component.text, data, resources)}</button>;
    case 'List':
      // TASK 121: the options are keyboard stops; the dialog-wide arrow/Space model in
      // DialogHost moves the caret with the selection, Space activates, Enter is the default.
      return (
        <div className={`gc-dialog-list${cls}`}>
          {((component.itemsPath ? getPath(data, String(component.itemsPath)) : component.items) as ListItem[] ?? []).map((item, index) => (
            <div key={index} role="option" tabIndex={0} aria-selected={String(value) === String(item.value)} className={`gc-dialog-list-item${String(value) === String(item.value) ? ' selected' : ''}`} onClick={() => set(item.value)}>{resolveText(String(item.text ?? ''), resources)}</div>
          ))}
        </div>
      );
    case 'TabControl':
      return <TabControl component={component} data={data} ctx={ctx} update={update} />;
    case 'LineStylePicker':
      return <CustomSelect className={`gc-dialog-select${cls}`} ariaLabel={dh(ctx.designer, 'lineStyle', 'Line style')} value={String(value ?? 'thin')} options={['thin', 'medium', 'thick', 'double', 'dotted', 'dashed'].map((style) => ({ text: dh(ctx.designer, `line${style[0].toUpperCase()}${style.slice(1)}`, style[0].toUpperCase() + style.slice(1)), value: style }))} onChange={(next) => set(String(next))} />;
    case 'BorderPreview':
      return <div className={`gc-dialog-border-preview${cls}`} data-preset={String(value ?? 'none')}><span /></div>;
    case 'NumberOptions':
      return <NumberOptions designer={ctx.designer} data={data} update={update} />;
    case 'ZoomMagnification':
      return <ZoomMagnification designer={ctx.designer} data={data} update={update} />;
    case 'RangePickButton':
      return <RangePickButton component={component} data={data} ctx={ctx} update={update} />;
    case 'BarcodeBody':
      return <BarcodeBody data={data} update={update} />;
    case 'MoveChartBody':
      return <MoveChartBody data={data} update={update} />;
    case 'SlicerFieldList':
      return <SlicerFieldList data={data} update={update} />;
    case 'PageSetupPage':
      return <PageSetupPage data={data} ctx={ctx} update={update} />;
    case 'PageMargins':
      return <PageMargins data={data} ctx={ctx} update={update} />;
    case 'PageHeaderFooter':
      return <PageHeaderFooter data={data} ctx={ctx} update={update} />;
    case 'PageSheetTab':
      return <PageSheetTab data={data} ctx={ctx} update={update} />;
    case 'FindOptionsToggle':
      return <FindOptionsToggle data={data} update={update} designer={ctx.designer} />;
    case 'FindOptions':
      return <FindOptions data={data} update={update} designer={ctx.designer} />;
    case 'FindResultsSection':
      return <FindResultsSection data={data} />;
    case 'ValidationCriteria':
      return <ValidationCriteria designer={ctx.designer} data={data} update={update} />;
    case 'NameManager':
      return <NameManager designer={ctx.designer} data={data} update={update} />;
    case 'InsertFunctionEditor':
      return <InsertFunctionBody designer={ctx.designer} data={data} update={update} />;
    case 'GoToEditor':
      return <GoToBody designer={ctx.designer} data={data} update={update} />;
    case 'GoToSpecialEditor':
      return <GoToSpecialBody designer={ctx.designer} data={data} update={update} />;
    case 'SeriesEditor':
      return <SeriesBody designer={ctx.designer} data={data} update={update} />;
    case 'NewTableStyleEditor':
      return <NewTableStyleBody designer={ctx.designer} data={data} update={update} />;
    /* TASK 93: the New Pivot Table Style dialog body. */
    case 'NewPivotStyleEditor':
      return <NewPivotStyleBody designer={ctx.designer} data={data} update={update} />;
    /* TASK 93 item 3: the per-type formula sparkline dialogs. */
    case 'FormulaSparklineEditor':
      return <FormulaSparklineBody designer={ctx.designer} data={data} update={update} />;
    case 'CellStatesManagerEditor':
      return <CellStatesManagerBody designer={ctx.designer} data={data} update={update} />;
    case 'CreateCellStateEditor':
      return <CreateCellStateBody designer={ctx.designer} data={data} update={update} />;
    case 'NewFormattingRuleEditor':
      return <NewFormattingRuleBody designer={ctx.designer} data={data} update={update} />;
    case 'RuleManagerEditor':
      return <RuleManagerBody designer={ctx.designer} data={data} update={update} />;
    /* TASK 109: the Conditional Format quick rules (Greater Than…, Top 10 Items…, …). */
    case 'CfQuickRuleEditor':
      return <CfQuickRuleBody designer={ctx.designer} data={data} update={update} />;
    case 'ChangeChartTypeEditor':
      return <ChangeChartTypeBody designer={ctx.designer} data={data} update={update} />;
    /* TASK 109: the Insert ▸ Charts dialog body. */
    case 'InsertChartEditor':
      return <InsertChartBody designer={ctx.designer} data={data} update={update} />;
    /* TASK 116: the Select Data Source dialog and its sub-dialogs. */
    case 'SelectDataEditor':
      return <SelectDataBody designer={ctx.designer} data={data as never} update={update} />;
    case 'HiddenEmptyCellsEditor':
      return <HiddenEmptyCellsBody data={data} update={update} />;
    case 'FunctionArgumentsEditor':
      return <FunctionArgumentsBody designer={ctx.designer} data={data} update={update} />;
    case 'SpreadSettingsEditor':
      return <SettingsBody designer={ctx.designer} data={data} update={update} tabs={spreadSettingTabs} kind="spread" />;
    case 'SheetSettingsEditor':
      return <SettingsBody designer={ctx.designer} data={data} update={update} tabs={sheetSettingTabs} kind="sheet" />;
    case 'BuiltInFileIconsEditor':
      return <BuiltInFileIconsEditor data={data} update={update} />;
    case 'TabStyleEditor':
      return <TabStyleEditor data={data} update={update} />;
    case 'MoveOrCopySheetList':
      return <div className="gc-dialog-list gc-move-copy-list" role="listbox" aria-label={dh(ctx.designer, 'beforeSheet', 'Before sheet:')}>
        {[...(data.names as string[]).map((name) => ({ label: name, value: name })), { label: dh(ctx.designer, 'moveToEnd', '(move to end)'), value: '(move to end)' }].map((row) => <div key={row.value} role="option" tabIndex={0} aria-selected={data.before === row.value} className={`gc-dialog-list-item${data.before === row.value ? ' selected' : ''}`} onClick={() => update('before', row.value)}>{row.label}</div>)}
      </div>;
    case 'TabColorEditor':
      return <TabColorEditor designer={ctx.designer} data={data} update={update} />;
    case 'UnhideSheetList':
      return <UnhideSheetList designer={ctx.designer} data={data} update={update} />;
    case 'CustomSortBody':
      return <SortDialogBody designer={ctx.designer} data={data} update={update} />;
    case 'PivotCreateBody':
      return <InsertPivotTableBody designer={ctx.designer} data={data} update={update} />;
    case 'PivotMoveBody':
      return <MovePivotTableBody data={data} update={update} />;
    case 'PivotValueFieldBody':
      return <ValueFieldSettingsBody designer={ctx.designer} data={data} update={update} />;
    case 'PivotFieldSettingsBody':
      return <FieldSettingsBody designer={ctx.designer} data={data} update={update} />;
    case 'PivotOptionsBody':
      return <PivotTableOptionsBody data={data} update={update} />;
    /* TASK 93: the Grouping dialog body. */
    case 'PivotGroupingBody':
      return <PivotGroupingBody data={data} update={update} />;
    /* TASK 77: Fields, Items & Sets dialogs + the report-filter confirmation. */
    case 'PivotCalcFieldBody':
      return <CalculatedFieldBody designer={ctx.designer} data={data} update={update} />;
    case 'PivotCalcItemBody':
      return <CalculatedItemBody designer={ctx.designer} data={data} update={update} />;
    case 'PivotSolveOrderBody':
      return <SolveOrderBody designer={ctx.designer} data={data} update={update} />;
    case 'PivotReportFilterBody':
      return <ReportFilterPagesBody data={data} />;
    case 'RemoveDuplicatesBody':
      return <RemoveDuplicatesBody designer={ctx.designer} data={data} update={update} />;
    case 'TextToColumnsWizard':
      return <TextToColumnsWizard designer={ctx.designer} data={data} update={update} />;
    case 'SubtotalBody':
      return <SubtotalDialogBody designer={ctx.designer} data={data} update={update} />;
    case 'ValidationHighlight':
      return <ValidationHighlightBody designer={ctx.designer} data={data} update={update} />;
    case 'FindResults':
      return <FindResults data={data} />;
    default:
      return <div className={`gc-dialog-unknown${cls}`}>{component.type}</div>;
  }
}

export function TabColorEditor({ designer, data, update }: { designer?: Designer; data: Record<string, unknown>; update: (path: string, value: unknown) => void }): React.ReactElement {
  const [hsl, setHsl] = useState({ h: 0, s: 0, l: 1 });
  const rgb = ['red', 'green', 'blue'].map((key) => Math.max(0, Math.min(255, Number(data[key]) || 0)));
  const color = ['red', 'green', 'blue'].every((key) => data[key] === '') ? 'transparent' : `rgb(${rgb.join(',')})`;
  const select = (next: typeof hsl): void => {
    setHsl(next);
    update('pickerSelected', true);
    const chroma = (1 - Math.abs(2 * next.l - 1)) * next.s;
    const sector = next.h * 6;
    const x = chroma * (1 - Math.abs(sector % 2 - 1));
    const channels = sector < 1 ? [chroma, x, 0] : sector < 2 ? [x, chroma, 0] : sector < 3 ? [0, chroma, x] : sector < 4 ? [0, x, chroma] : sector < 5 ? [x, 0, chroma] : [chroma, 0, x];
    channels.forEach((channel, index) => update(['red', 'green', 'blue'][index], Math.round((channel + next.l - chroma / 2) * 255)));
  };
  return <div className="gc-tab-color-editor">
    <div className="gc-tab-color-palette"><div className="gc-tab-color-spectrum" aria-label={dh(designer, 'colorSpectrum', "Color spectrum")} onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)} onPointerMove={(event) => {
      if (!(event.buttons & 1)) return;
      const rect = event.currentTarget.getBoundingClientRect();
      select({ ...hsl, h: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), s: Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height)) });
    }} onClick={(event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      select({ ...hsl, h: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), s: Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height)) });
    }} /><div className="gc-tab-color-lightness" role="slider" aria-label={dh(designer, 'lightness', "Lightness")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(hsl.l * 100)} style={{ background: `linear-gradient(to bottom, white, hsl(${hsl.h * 360} ${hsl.s * 100}% 50%), black)` }} onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)} onPointerMove={(event) => {
      if (!(event.buttons & 1)) return;
      const rect = event.currentTarget.getBoundingClientRect();
      select({ ...hsl, l: Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height)) });
    }} onClick={(event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      select({ ...hsl, l: Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height)) });
    }} /></div>
    <div className="gc-tab-color-fields">
      <div>{['red', 'green', 'blue'].map((key, index) => { const caption = dh(designer, key, key[0].toUpperCase() + key.slice(1)); return <label key={key}>{caption}: <input type="number" min="0" max="255" aria-label={`${caption}:`} value={data[key] === '' ? '' : rgb[index]} onChange={(event) => { update('pickerSelected', false); update(key, event.target.value); }} /></label>; })}</div>
      <div className="gc-tab-color-preview">{dh(designer, 'newColor', "New")}<div style={{ background: color }} /><div />{dh(designer, 'currentColor', "Current")}</div>
    </div>
  </div>;
}

function UnhideSheetList({ designer, data, update }: { designer: Designer; data: Record<string, unknown>; update: (path: string, value: unknown) => void }): React.ReactElement {
  const names = data.names as string[];
  const selected = data.selected as string[];
  const [anchor, setAnchor] = useState(0);
  // TASK 121: the list is keyboard-driven — arrows move the highlighted row, Space toggles it.
  const [cursor, setCursor] = useState(0);
  return <div className="gc-dialog-list gc-unhide-sheet-list" role="listbox" aria-label={dh(designer, 'unhideSheets', "Unhide one or more sheets:")} aria-multiselectable="true" tabIndex={0}
    onKeyDown={(event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); event.stopPropagation(); setCursor((at) => Math.max(0, Math.min(names.length - 1, at + (event.key === 'ArrowDown' ? 1 : -1)))); }
      else if (event.key === 'Home') { event.preventDefault(); event.stopPropagation(); setCursor(0); }
      else if (event.key === 'End') { event.preventDefault(); event.stopPropagation(); setCursor(names.length - 1); }
      else if (event.key === ' ') {
        event.preventDefault(); event.stopPropagation();
        const name = names[cursor];
        if (name) update('selected', selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name]);
        setAnchor(cursor);
      }
    }}>
    {names.map((name, index) => <div key={name} role="option" aria-selected={selected.includes(name)} className={`gc-dialog-list-item${selected.includes(name) ? ' selected' : ''}${cursor === index ? ' active' : ''}`}
      onMouseEnter={() => setCursor(index)}
      onClick={(event) => {
        if (event.shiftKey) update('selected', names.slice(Math.min(anchor, index), Math.max(anchor, index) + 1));
        else if (event.ctrlKey || event.metaKey) { update('selected', selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name]); setAnchor(index); }
        else { update('selected', [name]); setAnchor(index); }
        setCursor(index);
      }}>{name}</div>)}
  </div>;
}

function NameManager({ designer, data, update }: { designer: Designer; data: Record<string, unknown>; update: (path: string | undefined, value: unknown) => void }): React.ReactElement {
  const entries = (data.names ?? []) as DefinedNameEntry[];
  const filter = String(data.filter ?? '');
  const sort = data.sort as { key: string; direction: number } | undefined;
  const valueOf = (entry: DefinedNameEntry): string => definedNameValue(designer.gc, designer.getWorkbook(), entry);
  const columns: { key: keyof DefinedNameEntry & string; label: string; text: (entry: DefinedNameEntry) => string }[] = [
    { key: 'name', label: dh(designer, 'name', 'Name'), text: (entry) => entry.name },
    { key: 'value', label: dh(designer, 'value', 'Value'), text: valueOf },
    { key: 'refersTo', label: dh(designer, 'refersTo', 'Refers To'), text: (entry) => entry.refersTo },
    { key: 'scope', label: dh(designer, 'scope', 'Scope'), text: (entry) => entry.scope },
    { key: 'comment', label: dh(designer, 'comment', 'Comment'), text: (entry) => entry.comment },
  ];
  let visible = entries.filter((entry) => matchNameFilter(entry, filter, valueOf(entry)));
  if (sort) {
    const column = columns.find((candidate) => candidate.key === sort.key);
    if (column) visible = [...visible].sort((a, b) => column.text(a).localeCompare(column.text(b)) * (sort.direction || 1));
  }
  const selected = visible.find((entry) => entry.id === data.selected) ?? visible[0];
  const [filterOpen, setFilterOpen] = useState(false);
  // TASK 121: keyboard model for the filter combo (arrows move the highlight, Enter picks,
  // Escape closes just the popup). `filterHl` indexes the whole popup list, first row "Filter".
  const filterEntries: [string, string][] = [['', 'Filter'], ...(nameFilters as [string, string][])];
  const [filterHl, setFilterHl] = useState(0);
  const filterLabel = nameFilterLabel(filter);
  return <div className="gc-name-manager">
    <div className="gc-name-toolbar">
      <button className="gc-dialog-secondary" onClick={() => designer.showNewName()}>{dh(designer, 'nameNewBtn', "New...")}</button>
      <button className="gc-dialog-secondary" disabled={!selected || selected.readOnly} onClick={() => designer.showNewName(selected?.id)}>{dh(designer, 'nameEditBtn', "Edit...")}</button>
      <button className="gc-dialog-secondary" disabled={!selected || selected.readOnly} onClick={() => selected && designer.confirmDeleteName(selected.id)}>{resolveText('${res.delete}', designer.resources) || 'Delete'}</button>
      <label>{dh(designer, 'filterWith', "Filter with:")}
        <div className={`gc-name-filter-select${filterOpen ? ' open' : ''}`}>
          <div className="gc-name-filter-field" role="combobox" aria-expanded={filterOpen} aria-haspopup="listbox" aria-label={dh(designer, 'filterWith', 'Filter with:')} tabIndex={0}
            onClick={() => setFilterOpen((open) => !open)}
            onKeyDown={(event) => {
              // TASK 121: the combo's popup takes Enter/Escape/Space/arrows — Enter picks the
              // highlighted filter, Escape closes only the popup (the dialog stays open).
              if (filterOpen) {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault(); event.stopPropagation(); setFilterOpen(false);
                  update('filter', filterEntries[filterHl]?.[0] ?? '');
                }
                else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setFilterOpen(false); }
                else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault(); event.stopPropagation();
                  setFilterHl((at) => Math.max(0, Math.min(filterEntries.length - 1, at + (event.key === 'ArrowDown' ? 1 : -1))));
                }
                else if (event.key === 'Home' || event.key === 'End') {
                  event.preventDefault(); event.stopPropagation();
                  setFilterHl(event.key === 'Home' ? 0 : filterEntries.length - 1);
                }
                return;
              }
              if (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowDown') { event.preventDefault(); event.stopPropagation(); setFilterOpen(true); setFilterHl(0); }
            }}>
            <span className="gc-name-filter-text">{filter ? dh(designer, `nameFilter${filter}`, filterLabel) : dh(designer, 'filter', 'Filter')}</span>
            <span className="gc-name-filter-arrow" aria-hidden="true"><i /></span>
          </div>
          {filterOpen && <div className="gc-name-filter-list" role="listbox" aria-label={dh(designer, 'filterWith', 'Filter with:')}>
            {filterEntries.map(([value, label], index) => (
              <div key={label} role="option" aria-selected={filter === value} className={`gc-dialog-list-item${filter === value ? ' selected' : ''}${index === filterHl ? ' active' : ''}`}
                onMouseEnter={() => setFilterHl(index)}
                onClick={() => { setFilterOpen(false); update('filter', value); }}>{dh(designer, value ? `nameFilter${value}` : 'filter', label)}</div>
            ))}
          </div>}
        </div>
      </label>
    </div>
    <div className="gc-name-list" role="listbox" aria-label={dh(designer, 'nameManager', 'Name Manager')}>
      <table><thead><tr>{columns.map((column) => {
        const active = sort?.key === column.key;
        return <th key={column.key} aria-label={`${column.label} sort`} onClick={() => update('sort', { key: column.key, direction: active && sort?.direction === 1 ? -1 : 1 })}>
          <span>{column.label}</span><i className={`gc-name-sort${active ? (sort?.direction === -1 ? ' desc' : ' asc') : ''}`} aria-hidden="true" />
        </th>;
      })}</tr></thead><tbody>{visible.map((entry) => <tr key={entry.id} role="option" aria-selected={entry.id === selected?.id} tabIndex={0}
        onClick={() => update('selected', entry.id)} onDoubleClick={() => designer.showNewName(entry.id)}
        onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); designer.showNewName(entry.id); } }}>
        <td>{entry.name}</td><td>{valueOf(entry)}</td><td>{entry.refersTo}</td><td>{entry.scope}</td><td>{entry.comment}</td></tr>)}</tbody></table>
    </div>
  </div>;
}

function ValidationCriteria({ designer, data, update }: { designer: Designer; data: Record<string, unknown>; update: (path: string | undefined, value: unknown) => void }): React.ReactElement {
  const kind = String(data.validationType ?? 'Any value');
  const any = kind === 'Any value', list = kind === 'List', custom = kind === 'Custom';
  const between = [6, 7].includes(Number(data.operator));
  const field = (label: string, path: string): React.ReactElement => <label className="gc-dv-field">{label}<input className="gc-dialog-input" aria-label={label} value={String(data[path] ?? '')} onChange={(event) => update(path, event.target.value)} /></label>;
  return <div className="gc-validation-criteria">
    <fieldset><legend>{dh(designer, 'validationCriteria', "Validation Criteria")}</legend></fieldset>
    <div className="gc-dv-allow-row"><label className="gc-dv-field">{dh(designer, 'allow', "Allow:")}<CustomSelect className="gc-dialog-select gc-dv-type" ariaLabel={dh(designer, 'allow', 'Allow:')} value={kind} options={['Any value', 'Whole number', 'Decimal', 'List', 'Date', 'Time', 'Text length', 'Custom'].map((kind) => ({ text: dh(designer, `dv${kind.replace(/[^A-Za-z]/g, '')}`, kind), value: kind }))} onChange={(next) => update('validationType', String(next))} /></label>
      <div><CustomCheckbox checked={data.ignoreBlank === true} onChange={(next) => update('ignoreBlank', next)} label={dh(designer, 'ignoreBlank', "Ignore Blank")} />
      {list && <CustomCheckbox checked={data.inCellDropdown !== false} onChange={(next) => update('inCellDropdown', next)} label={dh(designer, 'inCellDropdown', "In-cell dropdown")} />}</div>
    </div>
    {!list && !custom && <label className="gc-dv-field">{dh(designer, 'data', "Data:")}<CustomSelect className="gc-dialog-select gc-dv-operator" ariaLabel={dh(designer, 'data', "Data:")} disabled={any} value={String(data.operator ?? 6)} options={[{ key: 'between', text: 'between', value: 6 }, { key: 'notBetween', text: 'not between', value: 7 }, { key: 'equalTo', text: 'equal to', value: 0 }, { key: 'notEqualTo', text: 'not equal to', value: 1 }, { key: 'greaterThan', text: 'greater than', value: 2 }, { key: 'lessThan', text: 'less than', value: 4 }, { key: 'greaterThanOrEqual', text: 'greater than or equal to', value: 3 }, { key: 'lessThanOrEqual', text: 'less than or equal to', value: 5 }].map((option) => ({ text: dh(designer, option.key, option.text), value: option.value }))} onChange={(next) => update('operator', Number(next))} /></label>}
    {!any && <>{field(list ? dh(designer, 'source', 'Source:') : custom ? dh(designer, 'formula', 'Formula:') : between ? (kind === 'Date' ? dh(designer, 'startDate', 'Start date:') : kind === 'Time' ? dh(designer, 'startTime', 'Start time:') : dh(designer, 'minimum', 'Minimum:')) : dh(designer, 'dvValue', 'Value:'), 'source')}{between && !list && !custom && field(kind === 'Date' ? dh(designer, 'endDate', 'End date:') : kind === 'Time' ? dh(designer, 'endTime', 'End time:') : dh(designer, 'maximum', 'Maximum:'), 'formula2')}</>}
  </div>;
}

/** Official Zoom dialog body: magnification radio group with a Custom row. */
function ZoomMagnification({ designer, data, update }: { designer: Designer; data: Record<string, unknown>; update: (path: string | undefined, value: unknown) => void }): React.ReactElement {
  const choice = String(data.choice ?? '100');
  const options: [string, string][] = [['200', '200%'], ['100', '100%'], ['75', '75%'], ['50', '50%'], ['25', '25%'], ['fit', dh(designer, 'fitSelection', 'Fit selection')]];
  return (
    <div className="gc-zoom-radio-group-inner">
      {options.map(([value, label]) => (
        <CustomRadio key={value} className="gc-zoom-radio gc-radio" checked={choice === value} onChange={() => update('choice', value)} label={label} />
      ))}
      <span className="gc-zoom-custom-row">
        <CustomRadio className="gc-zoom-radio gc-zoom-custom-radio gc-radio" checked={choice === 'custom'} onChange={() => update('choice', 'custom')} label={dh(designer, 'customZoom', "Custom:")} />
        <input
          className="gc-dialog-input gc-zoom-custom-input"
          type="number"
          disabled={choice !== 'custom'}
          value={Number(data.custom ?? 100)}
          onChange={(event) => { update('custom', event.target.value === '' ? 0 : Number(event.target.value)); if (choice !== 'custom') update('choice', 'custom'); }}
        />
        <span className="gc-dialog-text gc-zoom-percent-sign">%</span>
      </span>
    </div>
  );
}

function NumberOptions({ designer, data, update }: { designer: Designer; data: Record<string, unknown>; update: (path: string | undefined, value: unknown) => void }): React.ReactElement | null {
  const category = String(data.category ?? 'General');
  if (category === 'General') return null;
  return (
    <div className="gc-format-number-options-content">
      <div className="gc-dialog-label">{resolveText('${res.formatDialog.type}', designer.resources) || 'Type:'}</div>
      <input className="gc-dialog-input gc-format-code-input" value={String(data.formatCode ?? '')} onChange={(event) => update('formatCode', event.target.value)} />
      {['Number', 'Currency', 'Accounting', 'Percentage', 'Scientific', 'Fraction'].includes(category) && <>
        <div className="gc-dialog-label">{resolveText('${res.formatDialog.decimalPlaces}', designer.resources) || 'Decimal places:'}</div>
        <input className="gc-dialog-input gc-format-decimal-input" type="number" value={Number(data.decimalPlaces ?? 2)} onChange={(event) => update('decimalPlaces', Number(event.target.value))} />
      </>}
    </div>
  );
}

/** One row of the `FindResults` list (produced by find.ts's SearchOptions.results). */
interface FindResultRow { book: string; sheet: string; cell: string; value: string }

/** A `ComboBox`/`List` item as templates and dialog data carry them. */
interface ListItem { value?: unknown; text?: string }

/** The tab items of a `TabControl` component. */
interface TabItem { key?: string; text?: string; children?: IComponentRenderType[] }

/** The render context `DialogHost` builds and threads through the component tree. */
interface DialogContext {
  designer: Designer;
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
  rerender: () => void;
}

function convertOption(items: unknown, raw: string): unknown {
  if (!Array.isArray(items)) return raw;
  const found = (items as ListItem[]).find((item) => String(item.value) === raw);
  return found ? found.value : raw;
}

function normalizeColor(value: string): string {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value;
  if (/^#[0-9a-f]{3}$/i.test(value)) return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  return '#ffffff';
}

function TabControl({ component, data, ctx, update }: { component: IComponentRenderType; data: DialogData; ctx: DialogContext; update: (path: string | undefined, value: unknown) => void }): React.ReactElement {
  const items = (component.items as TabItem[]) ?? [];
  const [active, setActive] = useState(() => {
    const initial = ctx.designer.dialog?.initialTab;
    const found = items.findIndex((item) => item.key === initial);
    return found >= 0 ? found : 0;
  });
  // Publish the active tab key so the dialog footer can follow it (`visibleWhen` buttons).
  // The guard keeps this stable even though `update` is recreated on every parent render.
  useEffect(() => {
    const key = items[active]?.key ?? active;
    if (data.activeTab !== key) update('activeTab', key);
  }, [active, update, data, items]);
  useEffect(() => {
    const initial = ctx.designer.dialog?.initialTab;
    if (initial) {
      const index = items.findIndex((item) => item.key === initial);
      if (index >= 0) setActive(index);
    }
  }, [items, ctx.designer.dialog]);
  const current = items[active];
  return (
    <div className={`gc-dialog-tabs${component.className ? ` ${component.className}` : ''}`}>
      <div className="gc-dialog-tab-bar" role="tablist" onKeyDown={(event) => {
        // TASK 121: arrow keys move between the tabs of a tabbed dialog (the active tab is the
        // single Tab stop of the strip; Enter/Space work through the native button).
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        const source = event.target as HTMLElement;
        const index = Array.prototype.findIndex.call(event.currentTarget.children, (tab: Element) => tab === source);
        if (index < 0) return;
        event.preventDefault();
        const next = (index + (event.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length;
        setActive(next);
        (event.currentTarget.children[next] as HTMLElement | undefined)?.focus();
      }}>
        {items.map((item, index) => (
          <button key={item.key ?? index} role="tab" aria-selected={index === active} tabIndex={index === active ? 0 : -1} className={`gc-dialog-tab${index === active ? ' selected' : ''}`} onClick={() => setActive(index)}>{interpolate(item.text, data, ctx.designer.resources)}</button>
        ))}
      </div>
      <div className="gc-dialog-tab-panel" role="tabpanel">
        {(current?.children ?? []).map((child: IComponentRenderType, index: number) => <ComponentRenderer key={`${active}-${index}`} component={child} data={data} ctx={ctx} update={update} />)}
      </div>
    </div>
  );
}

function FindResults({ data }: { data: Record<string, unknown> }): React.ReactElement {
  const results = Array.isArray(data.results) ? data.results as FindResultRow[] : [];
  if (!results.length) return <div className="gc-find-results-empty" />;
  return (
    <div className="gc-find-results-list">
      {results.map((result, index) => (
        <div key={index} className="gc-find-result-row">
          <span>{result.book}</span><span>{result.sheet}</span><span>{result.cell}</span><span>{result.value}</span>
        </div>
      ))}
    </div>
  );
}
