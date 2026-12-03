import React, { useEffect, useRef, useState } from 'react';
import type { DesignerApi as Designer, DialogData, DialogState } from '../designer-api.ts';
import type { IComponentRenderType } from '../types.ts';
import { resolveText, getResources, uiKey } from '../resolve.ts';
import { FORMAT_CELLS_TEMPLATE } from './templates.ts';
import { FormatDialogContent } from './FormatDialog.tsx';
import { FunctionArgumentsBody, InsertFunctionBody } from './FunctionDialogs.tsx';
import { GoToBody, GoToSpecialBody, SeriesBody } from './GoToDialogs.tsx';
import { CellStatesManagerBody, CreateCellStateBody } from './CellStatesDialogs.tsx';
import { NewFormattingRuleBody, RuleManagerBody } from './ConditionalFormattingDialogs.tsx';
import { CfQuickRuleBody } from './CfQuickRuleDialog.tsx';
import { ChangeChartTypeBody, InsertChartBody } from './ChartTypeDialogs.tsx';
import { HiddenEmptyCellsBody, SelectDataBody } from './SelectDataDialogs.tsx';
import { NewTableStyleBody, NewPivotStyleBody } from './TableStyleDialogs.tsx';
import { FormulaSparklineBody } from './FormulaSparklineDialogs.tsx';
import { CellTypeSettingBody } from './CellTypeSettingDialogs.tsx';
import { BarcodeBody, HyperlinkPlaceBody, MoveChartBody, PageHeaderFooter, PageMargins, PageSheetTab, PageSetupPage, RangePickButton, SlicerFieldList } from './InsertDialogs.tsx';
import { ColorCombo } from './ColorCombo.tsx';
import { FindOptions, FindOptionsRow, FindResultsSection } from './FindDialog.tsx';
import { SettingsBody } from './SettingsDialog.tsx';
import { BuiltInFileIconsEditor, TabStyleEditor } from './IconStyleEditors.tsx';
import { RemoveDuplicatesBody, SortDialogBody, SubtotalDialogBody, TextToColumnsWizard, ValidationHighlightBody } from './DataDialogs.tsx';
import { FieldSettingsBody, InsertPivotTableBody, MovePivotTableBody, PivotTableOptionsBody, PivotGroupingBody, ValueFieldSettingsBody, CalculatedFieldBody, CalculatedItemBody, ReportFilterPagesBody, SolveOrderBody } from '../pivot-dialogs.tsx';
import { sheetSettingTabs, spreadSettingTabs } from '../settings-model.ts';
import { definedNameValue, definedNames, matchNameFilter, nameFilterLabel, nameFilters, type DefinedNameEntry } from '../defined-names.ts';
import { CustomCheckbox, CustomRadio, CustomRadioGroup, CustomSelect } from './custom-widgets.tsx';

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
  // TASK 148 (measured on the trial): toolbar buttons like Sort's "Add Level" and Remove
  // Duplicates' "Select All" are `div[role=button][tabindex=-1]` — not Tab stops, but the trial
  // focuses the first of them programmatically on open.
  '.gc-dialog-content [role=button][tabindex="-1"]',
].join(', ');

/** TASK 152 (kbd battery escClosed, both themes): the trial's Go To, Go To Special and Insert
 * Function do not close on Escape even with focus inside — Cancel/Close are the only way out. */
const DIALOGS_IGNORING_ESCAPE = ['gotoDialogTemplate', 'gotoSpecialDialogTemplate', 'insertFunctionDialogTemplate'];

export function DialogHost({ designer, entry }: { designer: Designer; entry?: DialogState }): React.ReactElement {
  const dialog = entry ?? designer.dialog!;
  const template = dialog.template;
  // TASK 148 (trial accessibility names: "New Name - Refer to:", "Create Table"): the trial's
  // placeholders can reference the DIALOG TITLE via {dialogTitle}; seed it into the dialog data
  // (same resolution as the header) so interpolate() finds it.
  const withTitle = (incoming: DialogData): DialogData => ({ ...incoming, dialogTitle: incoming.dialogTitle ?? String(resolveText(template.title ?? dialog.name, designer.resources) ?? dialog.name) });
  const [data, setData] = useState<DialogData>(() => withTitle(dialog.data));
  const [, setNonce] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  // Adopt data replaced from OUTSIDE the host (the Rules Manager's scope dropdown and `Apply`
  // re-read the live rules via designer.refreshConditionalRuleManager, which assigns a fresh
  // dialog.data object): without this sync the dialog body would keep showing the old snapshot.
  // `hostData` tracks the object WE published, so the write-back below never bounces back.
  const hostData = useRef<DialogData | null>(dialog.data);
  useEffect(() => { if (dialog.data !== hostData.current) setData(dialog.data); }, [dialog.data]);
  useEffect(() => { dialog.data = data; hostData.current = data; }, [data, dialog]);
  useEffect(() => {
    // Ignore Enter/Escape keydowns that began before this dialog existed: the command
    // palette (and other ribbon triggers) open dialogs synchronously from a keydown, so
    // the same physical key press must not immediately submit the freshly opened dialog.
    const openedAt = performance.now();
    const key = (event: KeyboardEvent): void => {
      if (event.type === 'keydown' && event.timeStamp < openedAt - 1) return;
      // TASK 148 (real-keyboard measurement on the trial): the trial's Enter/Escape handling is
      // scoped to the dialog — after a Tab walk moves focus OUT of the dialog (the trial does not
      // trap focus), Escape no longer closes it. Handle the keys only while the event target is
      // inside the dialog (or the event has no target at all, e.g. synthetic dispatches).
      const root = dialogRef.current;
      const target = event.target;
      if (root && target instanceof Node && target !== document && !root.contains(target)) return;
      // TASK 152 (kbd battery escClosed, both themes): the trial's Go To, Go To Special and Insert
      // Function never close on Escape — not even with focus INSIDE (battery escClosed false on all
      // three while Find/Format Cells/… close); they close via Cancel/Close only.
      if (event.key === 'Escape' && !DIALOGS_IGNORING_ESCAPE.includes(dialog.name)) designer.closeDialog(dialog.name, false);
      // TASK 121: Enter activates the dialog's DEFAULT button — OK on most dialogs, but
      // "Find Next" on Find (which stays open), so Enter must CLICK the primary footer
      // button instead of always submitting with OK. Enter on a focused button belongs to
      // that control (native click), as does Enter on a list option or in a textarea.
      // (Measured on the trial's Format Cells and Find and Replace dialogs.)
      if (event.key === 'Enter' && !event.defaultPrevented) {
        const enterTarget = event.target;
        if (enterTarget instanceof HTMLElement
          && (enterTarget.tagName === 'BUTTON' || enterTarget.tagName === 'TEXTAREA')) return;
        // TASK 152 (kbd battery, enterClosed): the trial's Go To, Go To Special and Remove Duplicates
        // have NO working default button — Enter with the caret on their editors/radios/toolbar cells
        // does nothing (measured false on all three), while every other dialog submits its primary.
        if (dialog.name === 'gotoDialogTemplate' || dialog.name === 'gotoSpecialDialogTemplate' || dialog.name === 'removeDuplicatesTemplate') return;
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
  // TASK 121: initial focus, as the trial does it: opening a dialog moves focus into its body
  // (Format Cells → the selected category item, Find → the "Find what" input).
  // TASK 148 (real focus measurement on the trial): closing does NOT restore focus — after close
  // document.activeElement is BODY on the trial, so the old "restore the previous element" cleanup
  // was our own invention and is removed.
  useEffect(() => {
    const root = dialogRef.current;
    // TASK 148 (real-event measurement): the trial puts the caret on the FIRST focusable control
    // of the body in DOM order — Insert/Delete Cells opens on the first radio (not the checked
    // one), Format Cells on the first category row (which is also the selected "General").
    // Selected-item preference removed: it put the caret on the wrong radio in Insert Cells.
    const stops = root ? [...root.querySelectorAll<HTMLElement>(DIALOG_FOCUSABLE_SELECTOR)].filter((el) => !el.matches('[role=tab]')) : [];
    const first = stops[0] ?? (root ? root.querySelector<HTMLElement>('[role=tab]') : null);
    // TASK 152 (kbd battery initialFocus): two trial dialogs ignore the first-stop rule. The CF
    // Rules Manager opens on its first TOOLBAR cell ("New Rule...", measured div|New Rule), and the
    // Text to Columns wizard opens on the DIALOG ELEMENT ITSELF (its role=dialog root takes the
    // caret, so the first Tab goes to the close button).
    if (dialog.name === 'ruleManagerDialogTemplate') (root?.querySelector<HTMLElement>('.gc-cf-tool') ?? stops[0] ?? root)?.focus();
    else if (dialog.name.startsWith('textToColumnDialogWizardStep')) root?.focus();
    else if (dialog.name === 'pageSetupDialog') {
      // TASK 152 (battery pageSetup tabs[0..3].initialFocus): the trial opens Page Setup with the
      // CANCEL footer button focused (and keeps it focused through tab clicks, whose tab divs are
      // not focusable).
      const cancels = [...(root?.querySelectorAll<HTMLElement>('.gc-dialog-footer .gc-dialog-button') ?? [])];
      (cancels.find((b) => !b.classList.contains('gc-dialog-button-primary')) ?? cancels[0] ?? root)?.focus();
    }
    else (first ?? root?.querySelector<HTMLElement>('.gc-dialog-footer .gc-dialog-button-primary'))?.focus();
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
      // TASK 149 (ex/fc-alignment indent-1/abc-official): the trial records an EDIT even when the
      // committed value equals the current one (an invalid spinner entry commits as the default and
      // still writes the style group). `__touched` carries the edited paths to the OK callback.
      const touched = new Set<string>((next.__touched as string[] | undefined) ?? []);
      touched.add(path);
      next.__touched = Array.from(touched);
      // TASK 149 (ex/fc-alignment indent-abc-official): `closeDialog` submits `dialog.data`, which
      // the write-back effect republishes only after the next render. A spinner commit from the
      // blur that precedes an OK click must be visible to the submit right away, so publish here.
      dialog.data = next;
      hostData.current = next;
      return next;
    });
  };
  const ctx = { designer, data, update, rerender: () => setNonce((n) => n + 1) };
  const allButtons = template.buttons ?? [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ];
  // `visibleWhen`/`primaryWhenTab` make the footer follow the dialog's active tab (Find and Replace).
  // TASK 148 (real-event DOM probe on the trial): tab-gated footer buttons STAY MOUNTED and are
  // `display: none` while their tab is inactive (the trial's Find tab footer contains 0x0
  // "Replace All"/"Replace" buttons before "Find All") — removing them changed the DOM.
  const activeTab = data.activeTab == null ? undefined : String(data.activeTab);
  const buttons = allButtons;
  const footerButtons = allButtons.map((button) => ({ button, hidden: button.visibleWhen !== undefined && button.visibleWhen !== activeTab }));
  /* TASK 146: the footer action, shared by the designer buttons and the sheet-dialog span buttons. */
  const footerClick = (button: typeof buttons[number]): void => {
    let close = button.closeAfterClick !== false;
    try {
      const result = button.click?.({ ...ctx, button });
      if (result === false) close = false;
    } catch (error) { console.error(error); }
    if (button.buttonType === 'Ok') designer.closeDialog(dialog.name, true);
    else if (button.buttonType === 'Cancel') designer.closeDialog(dialog.name, false);
    else if (close) designer.invalidate();
  };
  // TASK 148 (trial DOM structure, measured on the trial): for a MODAL dialog the overlay is a
  // SIBLING rendered before the dialog (both position:fixed, z-index 2000 — the later dialog
  // stacks above); for the MODELESS Find/Replace (`modal: false`) the trial mounts NO overlay at
  // all. Sheet-chrome dialogs (Paste Special) keep the nested overlay that centres them.
  // The trial does NOT close dialogs on outside clicks — the overlay just blocks them; the old
  // close-on-outside-mouseDown was our own invention and stays removed.
  // TASK 148 (real-mouse probe on the trial): dragging the HEADER moves the dialog — 1:1 with the
  // pointer (rowHeight measured 524,299 -> 584,339 for a +60,+40 drag; the modeless Find too), the
  // header computes `cursor: move`, and the dialog is clamped so it stays fully inside the viewport
  // with a 10px margin (hard drags stopped at x=10/y=10 and right=vw-10/bottom=vh-10). The trial
  // switches the dialog to explicit top/left px on the first move; sheet-chrome dialogs (anchored
  // by their overlay) never drag.
  const headerDrag = useRef<{ dx: number; dy: number } | null>(null);
  const onHeaderPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (template.chrome === 'sheet' || event.button !== 0) return;
    const root = dialogRef.current;
    if (!root || (event.target as HTMLElement).closest('button, [role="button"], input, select, textarea')) return;
    const rect = root.getBoundingClientRect();
    // The frame's centring rules use `!important` (they beat template overrides), so the dragged
    // position must be written as `!important` inline — an important inline declaration wins.
    root.style.setProperty('top', `${rect.top}px`, 'important');
    root.style.setProperty('left', `${rect.left}px`, 'important');
    root.style.setProperty('right', 'auto', 'important');
    root.style.setProperty('bottom', 'auto', 'important');
    root.style.setProperty('margin', '0', 'important');
    headerDrag.current = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* jsdom */ }
  };
  const onHeaderPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    const at = headerDrag.current;
    const root = dialogRef.current;
    if (!at || !root) return;
    const clamp = (value: number, size: number, extent: number): number => Math.min(Math.max(10, value), Math.max(10, extent - size - 10));
    root.style.setProperty('left', `${clamp(event.clientX - at.dx, root.offsetWidth, window.innerWidth)}px`, 'important');
    root.style.setProperty('top', `${clamp(event.clientY - at.dy, root.offsetHeight, window.innerHeight)}px`, 'important');
  };
  const onHeaderPointerUp = (): void => { headerDrag.current = null; };
  const dialogNode = (
    <div ref={dialogRef} onKeyDown={onDialogKeyDown} tabIndex={-1} className={`gc-designer-dialog gc-dialog${template.chrome === 'sheet' ? ' gc-dialog-sheet' : ''}`} role="dialog" aria-label={String(data.dialogTitle ?? resolveText(template.title ?? dialog.name, designer.resources) ?? dialog.name)} data-template={dialog.name} data-active-tab={activeTab}>
        <div className="gc-dialog-header" onPointerDown={onHeaderPointerDown} onPointerMove={onHeaderPointerMove} onPointerUp={onHeaderPointerUp}>
          {template.chrome === 'sheet' ? (
            /* TASK 146 (paste/openPasteSpecialDialog): the trial's sheet dialog chrome — the title is
             * plain text spans and the close is a `×` span (data-cmd=close), no button elements. */
            <div className="gc-sjs-dialog-title"><span className="gc-sjs-dialog-title-text">{String(data.dialogTitle ?? resolveText(template.title ?? dialog.name, designer.resources))}</span><span className="sjs-cancel-icon" data-cmd="close" onClick={() => designer.closeDialog(dialog.name, false)}>×</span></div>
          ) : (
            <>
              <div className="gc-dialog-title">{String(data.dialogTitle ?? resolveText(template.title ?? dialog.name, designer.resources))}</div>
              <button className="gc-dialog-close" aria-label={resolveText('${res.close}', designer.resources) || 'Close'} onClick={() => designer.closeDialog(dialog.name, false)}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" /></svg></button>
            </>
          )}
        </div>
        <div className="gc-dialog-content">
          {dialog.name === FORMAT_CELLS_TEMPLATE
            ? <FormatDialogContent designer={designer} data={data} update={update} />
            : template.content.map((component, index) => (
              <ComponentRenderer key={index} component={component} data={data} ctx={ctx} update={update} />
            ))}
        </div>
        {!template.hideFooter && (template.chrome === 'sheet' ? (
          /* TASK 146 (paste/openPasteSpecialDialog): the trial's sheet-dialog footer: `<span>` text
           * buttons, the extra commands (Paste Link) in a left group, OK/Cancel in a right group —
           * the innerText lines come out as "Paste Link" / "OK Cancel" exactly like the trial. */
          <div className="gc-dialog-footer gc-sjs-dialog-footer">
            <span className="gc-sjs-footer-left">{buttons.filter((button) => button.buttonType !== 'Ok' && button.buttonType !== 'Cancel').map((button, index) => <span key={index} className={`gc-sjs-dialog-button${button.className ? ` ${button.className}` : ''}`} onClick={() => footerClick(button)}>{resolveText(button.text, designer.resources)}</span>)}</span>
            <span className="gc-sjs-footer-right">{buttons.filter((button) => button.buttonType === 'Ok' || button.buttonType === 'Cancel').map((button, index) => <React.Fragment key={index}>{index > 0 ? ' ' : ''}<span className={`gc-sjs-dialog-button${button.buttonType === 'Ok' ? ' gc-sjs-dialog-button-ok' : ''}`} onClick={() => footerClick(button)}>{resolveText(button.text, designer.resources)}</span></React.Fragment>)}</span>
          </div>
        ) : <div className="gc-dialog-footer">
          {footerButtons.map(({ button, hidden }, index) => (
            <button
              key={index}
              aria-label={resolveText(button.text, designer.resources)}
              aria-hidden={hidden || undefined}
              style={hidden ? { display: 'none' } : undefined}
              className={`gc-dialog-button${(button.primaryWhen !== undefined ? !!button.primaryWhen(data) : button.buttonType === 'Ok' || (button.primaryWhenTab !== undefined && (Array.isArray(button.primaryWhenTab) ? button.primaryWhenTab.includes(activeTab ?? '') : button.primaryWhenTab === activeTab))) ? ' gc-dialog-button-primary' : ''}${button.styledDisabledWhen && button.styledDisabledWhen(data) ? ' gc-dialog-button-styled-disabled' : ''}${button.className ? ` ${button.className}` : ''}`}
              disabled={!!button.disabled || (button.disabledWhen ? !!button.disabledWhen(data) : false)}
              onClick={() => footerClick(button)}
            >
              {/* TASK 148: the trial wraps the footer-button caption in a span with `padding: 0 1em`
                * (measured: button w = text + 2em + 1px/6px padding + 1px border, min 80px) — the same
                * span makes Cancel 82.2 / Find Next 97.7 / Replace All 107.3 px wide. */}
              <span className="gc-dialog-button-text">{resolveText(button.text, designer.resources)}</span>
            </button>
          ))}
        </div>)}
    </div>
  );
  // TASK 148 (trial DOM structure): sheet dialogs keep the nested centring overlay; modal dialogs
  // render the overlay as a SIBLING before the dialog (both fixed z-2000, the dialog stacks on
  // top); the modeless Find/Replace gets NO overlay.
  if (template.chrome === 'sheet') {
    return <div className="gc-designer-dialog-overlay" data-template={dialog.name} role="presentation">{dialogNode}</div>;
  }
  if (template.modal === false) return dialogNode;
  return (
    <>
      <div className="gc-designer-dialog-overlay" data-template={dialog.name} role="presentation" />
      {dialogNode}
    </>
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
    case 'GroupBox': {
      // TASK 152 (`.probe/t152/radios-official.json` insertCells/deleteCells): the trial wraps a
      // radio GroupBox' options in `div[role=radiogroup].gc-radio-group` with a shared generated
      // `name` on every input — that is what makes the radio group one Chromium Tab stop.
      const kids = component.children?.map((child, index) => <ComponentRenderer key={index} component={child} data={data} ctx={ctx} update={update} />);
      return <fieldset className={`gc-dialog-groupbox${cls}`}><legend>{interpolate(component.text, data, resources)}</legend>{
        component.children?.some((child) => child.type === 'Radio') ? <CustomRadioGroup>{kids}</CustomRadioGroup> : kids
      }</fieldset>;
    }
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
      // TASK 146 (functions/defineName ctrl "combobox|Scope:"): the trial labels the combo with the
      // row label (aria on the field AND on its dropdown button); use the template's label text.
      const comboAria = component.ariaLabel ? resolveText(String(component.ariaLabel), resources) : component.bindingPath ? (resolveText(`\${res.dialogs.${uiKey(String(component.bindingPath))}}`, resources) || String(component.bindingPath)) : '';
      return <CustomSelect className={`gc-dialog-select${cls}`} ariaLabel={comboAria} value={value} options={options} onChange={(next) => set(convertOption(items, String(next)))} />;
    }
    case 'CheckBox':
      // TASK 152 (batt kbd protectSheet/removeDuplicates walks): the trial's template check-box
      // rows are Tab stops (`div.gc-check-box-container[tabindex=0]`) — ours were click-only.
      return <CustomCheckbox className={cls.trim()} tabStop checked={!!value} onChange={(next) => set(next)} label={interpolate(component.text, data, resources)} />;
    case 'Radio':
      // With `value` the whole group shares one bindingPath, so the options are mutually exclusive.
      return <CustomRadio className={cls.trim()} checked={component.value === undefined ? !!value : String(value) === String(component.value)} onChange={() => set(component.value === undefined ? true : component.value)} label={interpolate(component.text, data, resources)} />;
    case 'ColorPicker':
      /* TASK 146 (links-comments/insertHyperLink ctrl "combobox|Link Color:"): the trial's colour
       * editor is a swatch combo + dropdown button only — no extra hex input in the DOM.
       * TASK 149 (probe9, official): its popup is the shared colour gallery — "Theme Colors" and
       * "Standard Colors" swatches plus "No Color" and "More Colors..." menu items (no role=option
       * rows); the Settings dialogs use the very same `ColorCombo` widget. */
      return (
        <span className={`gc-dialog-color${cls}`}>
          <ColorCombo width={92} ariaLabel={resolveText(`\${res.dialogs.${uiKey(String(component.bindingPath ?? ''))}}`, resources) || String(component.bindingPath ?? '')}
            designer={ctx.designer} value={normalizeColor(String(value ?? '#ffffff'))} onChange={(next) => set(String(next))} />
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
    case 'RangePickerEditor':
      /* TASK 146 (functions/defineName ctrl "button|New Name - Refer to:"): the trial's
       * refer-to editor is a range-select — the field plus a picker caret. */
      return (
        <span className="gc-range-picker-editor">
          <input className={`gc-dialog-input${cls}`} type="text" aria-label={interpolate(component.placeholder, data, resources) || String(component.bindingPath ?? '')} value={String(value ?? '')} onChange={(event) => set(event.target.value)} />
          {/* TASK 152 (kbd defineName/cfNewRule walks): the trial's RangePickerEditor picker is NOT a
           * Tab stop (focus goes input → textarea/combo), unlike the Insert Table picker. */}
          <button type="button" tabIndex={-1} className="gc-range-pick-button" aria-label={interpolate(component.placeholder, data, resources) || String(component.bindingPath ?? '')} onClick={() => {
            const range = ctx.designer.getWorkbook().getActiveSheet().getSelections?.()?.find(Boolean);
            if (range) set(`${String.fromCharCode(65 + Math.max(0, range.col))}${Math.max(0, range.row) + 1}:${String.fromCharCode(65 + Math.max(0, range.col + Math.max(1, range.colCount) - 1))}${Math.max(0, range.row + Math.max(1, range.rowCount) - 1)}`);
          }}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <rect x="1" y="2" width="14" height="12" rx="1" fill="#dfeaf7" stroke="#4f81bd" />
              <path d="M1 6h14M6 6v8M1 10h5M11 2v12" stroke="#4f81bd" strokeWidth="0.8" />
            </svg>
          </button>
        </span>
      );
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
    case 'FindOptions':
      return <FindOptions data={data} update={update} designer={ctx.designer} />;
    case 'FindOptionsRow':
      return <FindOptionsRow data={data} update={update} designer={ctx.designer} />;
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
    /* TASK 144: the Cell Types gallery setting dialogs (11 dedicated types). */
    case 'CellTypeSettingEditor':
      return <CellTypeSettingBody designer={ctx.designer} data={data} update={update} />;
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
    case 'HyperlinkPlace':
      return <HyperlinkPlaceBody designer={ctx.designer} update={update} />;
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
  // TASK 159 (live both-sides probe `.probe/t159/w11-dialogstack.json`): the trial returns to the
  // SAME Name Manager after a New/Edit dialog closes (the parked dialog is restored) and its grid
  // reflects the workbook live. We used to re-show the template with a fresh snapshot, which under
  // TASK 148's dialog parking stacked a second Name Manager — so read the entries every render and
  // fall back to the snapshot only when there is no workbook (unit-test harnesses).
  let entries = (data.names ?? []) as DefinedNameEntry[];
  try { const wb = designer.getWorkbook?.(); if (wb) entries = definedNames(wb); } catch { /* harness */ }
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
  // Escape closes just the popup). TASK 149 (enum/name-manager combo "Filter with:" probe): the
  // trial's popup is exactly the 7 filters starting with "Clear Filter" — the closed field shows
  // the "Filter" placeholder text, the popup does NOT list it as a row.
  const filterEntries: [string, string][] = [...(nameFilters as [string, string][])];
  const [filterHl, setFilterHl] = useState(0);
  const filterLabel = nameFilterLabel(filter);
  return <div className="gc-name-manager">
    <div className="gc-name-toolbar">
      {/* TASK 148 (real-event DOM probe on the trial): the toolbar buttons are `div[role=button]`
       * (New... focusable and focused on open, aria-label = the caption; disabled ones grey via
       * aria-disabled) — not <button> elements; the battery compares tag+role on initial focus. */}
      <div role="button" tabIndex={0} className="gc-dialog-secondary" aria-label={dh(designer, 'nameNewBtn', 'New...')}
        onClick={() => designer.showNewName()}
        onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); designer.showNewName(); } }}>{dh(designer, 'nameNewBtn', "New...")}</div>
      {/* TASK 146 (functions/nameManager.disabled Edit.../Delete): battery re-run confirms the
       * trial DISABLES both buttons while no name exists (they grey through the same styling). */}
      <div role="button" tabIndex={!selected || selected.readOnly ? -1 : 0} className="gc-dialog-secondary" aria-disabled={!selected || selected.readOnly || undefined} aria-label={dh(designer, 'nameEditBtn', 'Edit...')}
        onClick={() => { if (!selected || selected.readOnly) return; designer.showNewName(selected.id); }}
        onKeyDown={(event) => { if ((event.key === ' ' || event.key === 'Enter') && selected && !selected.readOnly) { event.preventDefault(); event.stopPropagation(); designer.showNewName(selected.id); } }}>{dh(designer, 'nameEditBtn', "Edit...")}</div>
      <div role="button" tabIndex={!selected || selected.readOnly ? -1 : 0} className="gc-dialog-secondary" aria-disabled={!selected || selected.readOnly || undefined} aria-label={resolveText('${res.delete}', designer.resources) || 'Delete'}
        onClick={() => { if (!selected || selected.readOnly) return; void designer.confirmDeleteName(selected.id); }}
        onKeyDown={(event) => { if ((event.key === ' ' || event.key === 'Enter') && selected && !selected.readOnly) { event.preventDefault(); event.stopPropagation(); void designer.confirmDeleteName(selected.id); } }}>{resolveText('${res.delete}', designer.resources) || 'Delete'}</div>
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
            {/* TASK 146 (functions/nameManager ctrl "button|Filter with:"): the trial's combo has a
             * separate dropdown button with the same accessible name. */}
            <span className="gc-name-filter-arrow" role="button" aria-label={dh(designer, 'filterWith', 'Filter with:')}
              onClick={(event) => { event.stopPropagation(); setFilterOpen((open) => !open); }}><i /></span>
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
      {/* TASK 146 (functions/nameManager ctrl "textarea"): the trial's filter combo keeps an
       * off-screen search editor attached (visible only to the accessibility tree). */}
      <textarea className="gc-name-filter-editor" aria-hidden="true" tabIndex={-1} value="" readOnly />
    </div>
    <div className="gc-name-list" role="listbox" aria-label={dh(designer, 'nameManager', 'Name Manager')}>
      <table><thead style={entries.length ? undefined : { display: 'none' }}><tr>{columns.map((column) => {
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

export function ValidationCriteria({ designer, data, update }: { designer: Designer; data: Record<string, unknown>; update: (path: string | undefined, value: unknown) => void }): React.ReactElement {
  const kind = String(data.validationType ?? 'Any value');
  const any = kind === 'Any value', list = kind === 'List', custom = kind === 'Custom';
  const between = [6, 7].includes(Number(data.operator));
  /* TASK 146 battery (validation/dataValidation, official combo probe): the trial labels the single
   * value field by comparison direction — "Minimum:" for greater(OrEqual), "Maximum:" for
   * less(OrEqual), "Value:" for equal/not equal. */
  const singleValueLabel = (operator: number, dh: (key: string, fallback: string) => string): string =>
    operator === 2 || operator === 3 ? dh('minimum', 'Minimum:')
      : operator === 4 || operator === 5 ? dh('maximum', 'Maximum:')
        : dh('dvValue', 'Value:');
  /* TASK 160 (`.probe/t160/dv-official-fields.json`, both sides): every DV value field (List
   * Source, Custom Formula, the between/single Minimum/Maximum/Value pairs) is the trial's
   * RANGE-SELECT widget family — `div.gc-range-select (400x28) > span.range-select-container >
   * input.range-input (374x16, aria-label = the DIALOG TITLE) + div.range-select-button (22x22,
   * same aria)` — not a plain `gc-dialog-input` (the TASK 156 recorded gap, and wider than the
   * combo row: the trial's boxes are 400 px against the 250 px combos). Same widget the Insert
   * Function arguments use; picker-button sheet-picking is not wired (measured parity: the trial
   * button is a plain mounted control; DV geometry/typing parity is what the probes cover). */
  const dialogTitle = (): string => String(data.dialogTitle ?? dh(designer, 'dataValidation', 'Data Validation'));
  const field = (label: string, path: string): React.ReactElement => (
    // The trial row: combo bottom 295.4 -> label 300.4 (+5) -> field top 317.4 — the label row
    // carries 2 px more headroom than the column's 3 px gap (probe `t160/dv-official-fields.json`).
    <label className="gc-dv-field" style={{ width: 400, marginTop: 2 }}>
      {label}
      <div className="gc-range-select" style={{ width: 400, height: 28 }}>
        <span className="range-select-container">
          <input className="range-input" style={{ height: 16 }} aria-label={dialogTitle()} value={String(data[path] ?? '')} onChange={(event) => update(path, event.target.value)} />
        </span>
        <div role="button" tabIndex={0} className="range-select-button" aria-label={dialogTitle()}><span /></div>
      </div>
    </label>
  );
  /* TASK 156 item 7 (`.probe/t157/k15.mjs`, innerText of the live dialog on both sides, every
   * Allow kind): the trial's DV Settings DOM order is `Allow → Data → Ignore Blank [+ In-cell
   * dropdown] → (value fields) → Clear All` — the checkbox column comes BEFORE the fields, and it
   * paints at dialog px (284,136) via absolute position (a round's earlier note had it the other
   * way around; k15 re-measured all five kinds and the checkboxes lead the fields everywhere).
   * The block is absolutely positioned (inline styles, so the geometry stays pixel-identical). */
  return <div className="gc-validation-criteria">
    <fieldset><legend>{dh(designer, 'validationCriteria', "Validation Criteria")}</legend></fieldset>
    <div className="gc-dv-allow-row" style={{ display: 'block', position: 'relative' }}>
      <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: 0 }}>
        <label className="gc-dv-field">{dh(designer, 'allow', "Allow:")}<CustomSelect className="gc-dialog-select gc-dv-type" ariaLabel={dh(designer, 'allow', 'Allow:')} value={kind} options={['Any value', 'Whole number', 'Decimal', 'Date', 'List', 'Text length', 'Custom'].map((kind) => ({ text: dh(designer, `dv${kind.replace(/[^A-Za-z]/g, '')}`, kind), value: kind }))} onChange={(next) => update('validationType', String(next))} /></label>
        {/* TASK 149 (ex/dv-settings allow-custom/allow-list-ok, official): the trial keeps the "Data:" operator
         * combo visible for List and Custom too (showing "between"); it is only inert there. */}
        <label className="gc-dv-field">{dh(designer, 'data', "Data:")}<CustomSelect className="gc-dialog-select gc-dv-operator" ariaLabel={dh(designer, 'data', "Data:")} disabled={any} value={String(data.operator ?? 6)} options={[{ key: 'between', text: 'between', value: 6 }, { key: 'notBetween', text: 'not between', value: 7 }, { key: 'equalTo', text: 'equal to', value: 0 }, { key: 'notEqualTo', text: 'not equal to', value: 1 }, { key: 'greaterThan', text: 'greater than', value: 2 }, { key: 'lessThan', text: 'less than', value: 4 }, { key: 'greaterThanOrEqual', text: 'greater than or equal to', value: 3 }, { key: 'lessThanOrEqual', text: 'less than or equal to', value: 5 }].map((option) => ({ text: dh(designer, option.key, option.text), value: option.value }))} onChange={(next) => update('operator', Number(next))} /></label>
        <div style={{ position: 'absolute', left: 260, top: 23 }}>
          <CustomCheckbox checked={data.ignoreBlank === true} disabled={any} onChange={(next) => update('ignoreBlank', next)} label={dh(designer, 'ignoreBlank', "Ignore Blank")} />
          {list && <CustomCheckbox checked={data.inCellDropdown !== false} onChange={(next) => update('inCellDropdown', next)} label={dh(designer, 'inCellDropdown', "In-cell dropdown")} />}
        </div>
        {!any && <>{field(list ? dh(designer, 'source', 'Source:') : custom ? dh(designer, 'formula', 'Formula:') : between ? (kind === 'Date' ? dh(designer, 'startDate', 'Start date:') : kind === 'Time' ? dh(designer, 'startTime', 'Start time:') : dh(designer, 'minimum', 'Minimum:')) : singleValueLabel(Number(data.operator), (key, fallback) => dh(designer, key, fallback)), 'source')}{between && !list && !custom && field(kind === 'Date' ? dh(designer, 'endDate', 'End date:') : kind === 'Time' ? dh(designer, 'endTime', 'End time:') : dh(designer, 'maximum', 'Maximum:'), 'formula2')}</>}
      </div>
    </div>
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
      {/* TASK 148 (real mouse/keyboard measurement on the trial): the tab strip contributes NO Tab
        * stop (every tab is tabIndex=-1 — the battery walks never visit a tab) and carries no
        * aria-selected (the active tab is marked by the `selected` class only); an ArrowRight on a
        * focused tab does NOT switch tabs (the trial's focus model leaves the tablist inert). */}
      <div className="gc-dialog-tab-bar" role="tablist">
        {items.map((item, index) => (
          <div key={item.key ?? index} role="tab" className={`gc-dialog-tab${index === active ? ' selected' : ''}`} onClick={() => setActive(index)}>{interpolate(item.text, data, ctx.designer.resources)}</div>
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
