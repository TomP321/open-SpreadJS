/*
 * The designer's own dropdown and checkbox widgets, as the trial renders them
 * (black box): a bordered field with the current text and a small boxed
 * triangle button on the right, a popup list for choosing; a square checkbox
 * with our own check glyph. Used by the Sort dialog and the Name Manager so
 * they no longer rely on the native <select>/<input> look.
 */
import React, { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { T } from './t.ts';

export interface CustomOption { text: string; value: unknown }

/* TASK 152: the group `name` shared by every radio inside a CustomRadioGroup (trial DOM). */
const RadioNameContext = createContext<string | undefined>(undefined);

export function useRadioName(): string | undefined {
  return useContext(RadioNameContext);
}

/** The trial's dropdown: read-only text field + boxed triangle + popup list. */
export function CustomSelect({ value, options, onChange, className, ariaLabel, disabled, style, swatchStyle, fieldTabIndex }: {
  value: unknown; options: CustomOption[]; onChange: (value: unknown) => void;
  className?: string; ariaLabel?: string; disabled?: boolean; style?: React.CSSProperties;
  /** TASK 146: when set, the field shows a colour swatch (the trial's colour-combo preview). */
  swatchStyle?: React.CSSProperties;
  /** TASK 152 (battery kbd walk of the CF Rules Manager): the trial's filter combo is NOT a Tab
   *  stop there (the walk runs toolbar → list rows only) — this combo renders tabindex -1. */
  fieldTabIndex?: number;
}): React.ReactElement {
  const [open, setOpen] = useState(false);
  // TASK 121: Windows keyboard model for the dropdown: ArrowDown/Up/Enter/Space open the list,
  // ArrowUp/Down (and Home/End) move the highlighted option, Enter selects it, Escape closes
  // just the popup (the dialog stays open). The highlight lives on the option (`aria-active-
  // descendant`), the focus stays on the field — same as the trial's combo boxes.
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const selectedIndex = options.findIndex((option) => String(option.value) === String(value ?? ''));
  const show = (): void => { setActive(selectedIndex >= 0 ? selectedIndex : 0); setOpen(true); };
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent): void => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);
  const current = options.find((option) => String(option.value) === String(value ?? '')) ?? options.find((option) => option.value === value);
  const pick = (index: number): void => {
    setOpen(false);
    const option = options[index];
    // TASK 149 (ex/fc-alignment v-top/h-general-official): selecting the option that is already
    // the combo's value is a no-op in the trial — no change event, nothing written.
    if (option && String(option.value) !== String(current?.value ?? value)) onChange(option.value);
  };
  const onKeyDown = (event: React.KeyboardEvent): void => {
    if (disabled) return;
    if (!open) {
      if (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        event.stopPropagation();
        show();
      }
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault(); event.stopPropagation();
        setActive((index) => Math.min(options.length - 1, index + 1));
        break;
      case 'ArrowUp':
        event.preventDefault(); event.stopPropagation();
        setActive((index) => Math.max(0, index - 1));
        break;
      case 'Home':
        event.preventDefault(); event.stopPropagation();
        setActive(0);
        break;
      case 'End':
        event.preventDefault(); event.stopPropagation();
        setActive(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault(); event.stopPropagation();
        pick(active);
        break;
      case 'Escape':
        // Close only the popup; `stopPropagation` keeps the dialog's Escape handler from
        // receiving the keystroke (the whole dialog must stay open, as on Windows).
        event.preventDefault(); event.stopPropagation();
        setOpen(false);
        break;
      case 'Tab':
        setOpen(false);
        break;
      default:
        break;
    }
  };
  return (
    <div ref={root} className={`gc-custom-select${open ? ' open' : ''}${disabled ? ' disabled' : ''}${className ? ` ${className}` : ''}`} style={style}>
      <div className="gc-custom-select-field" role="combobox" aria-expanded={open} aria-haspopup="listbox" aria-label={ariaLabel} aria-disabled={disabled || undefined} aria-activedescendant={open ? `${id}-option-${active}` : undefined} tabIndex={fieldTabIndex ?? (disabled ? -1 : 0)}
        onClick={() => { if (!disabled) { if (open) setOpen(false); else show(); } }}
        onKeyDown={onKeyDown}>
        {swatchStyle
          ? <span className="gc-custom-select-swatch" style={swatchStyle} />
          : <span className="gc-custom-select-text">{current?.text ?? ''}</span>}
        {/* TASK 146 (cf/highlightCellsRulesGreaterThan.*, sort-filter/*, functions/defineName):
         * the trial renders every combo as `combo + a separate dropdown button` (measured DOM);
         * expose the caret the same way so the accessible tree matches, and make it clickable. */}
        <span className="gc-custom-select-arrow" role="button" aria-label={ariaLabel} aria-disabled={disabled || undefined}
          onClick={(event) => { event.stopPropagation(); if (!disabled) { if (open) setOpen(false); else show(); } }}><i /></span>
      </div>
      {open && (
        /* TASK 156 item 7 (`.probe/t157/k17.mjs`, both sides): the trial's DV Allow list shows ALL
         * seven 28 px options (196 px); the shared class's old 180 px cap clipped the seventh
         * ("Custom") under the dialog panel — it could not be seen or clicked. Height to content,
         * capped where the trial fits seven items. */
        <div className="gc-custom-select-list" role="listbox" aria-label={ariaLabel} style={{ maxHeight: 196 }}>
          {options.map((option, index) => (
            <div key={index} id={`${id}-option-${index}`} role="option" aria-selected={String(option.value) === String(current?.value)}
              className={`gc-dialog-list-item${String(option.value) === String(current?.value) ? ' selected' : ''}${index === active ? ' active' : ''}`}
              onMouseEnter={() => setActive(index)}
              onClick={() => pick(index)}>{option.text}</div>
          ))}
        </div>
      )}
    </div>
  );
}

/** The trial's checkbox: a square with an inset border and our own check glyph.
 * `tabStop` (TASK 152, Go To Special / Page Setup / Format Cells rows): those dialogs put
 * tabindex=0 on the ROW WRAPPER (the battery's Tab walk lands on the wrapper div, whose innerText
 * is the caption), not on the 16x19 box — Space on the wrapper toggles, like the trial.
 * TASK 152 (battery kbd gotoSpecial/removeDuplicates walks): on the trial the row wrapper keeps
 * its `tabindex=0` even while the check itself is DISABLED (`.gc-special-checkbox
 * .gc-component-disabled` sits INSIDE the tabbable `div.gc-check-box-container[tabindex=0]`), so
 * a disabled row is still a Tab stop; ours dropped the attribute and lost the stop. */
export function CustomCheckbox({ checked, onChange, label, disabled, className, tabStop }: {
  checked: boolean; onChange: (value: boolean) => void; label: string; disabled?: boolean; className?: string; tabStop?: boolean;
}): React.ReactElement {
  // TASK 70 (measured on the trial's Move or Copy dialog): the `role=checkbox` element is the
  // 16x19 BOX next to the label (a `.check-box-container` with a 16x16 visual inside), not a
  // wrapper around the text — the paired layout gate measures it and the label sits outside.
  // The click handler stays on the wrapper (label clicks bubble); keyboard focus is on the box.
  // TASK 148 (real-event DOM probe on the trial): every `.check-box-container` carries
  // tabIndex=-1 — the trial's check boxes are NOT Tab stops (click only); we keep the Space
  // handler so programmatic key events (and assistive tech that focuses the box) still work.
  return (
    <div className={`gc-custom-checkbox${tabStop ? ' gc-check-box-container' : ''}${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}${className ? ` ${className}` : ''}`}
      tabIndex={tabStop ? 0 : undefined}
      onKeyDown={tabStop ? (event) => { if ((event.key === ' ' || event.key === 'Enter') && !disabled) { event.preventDefault(); event.stopPropagation(); onChange(!checked); } } : undefined}
      onClick={disabled ? undefined : () => onChange(!checked)}>
      <span role="checkbox" aria-checked={checked} aria-label={label} aria-disabled={disabled || undefined} tabIndex={-1}
        className={`gc-custom-checkbox-box check-box-container${checked ? ' checked' : ''}`}
        onKeyDown={(event) => { if (!disabled && event.key === ' ') { event.preventDefault(); event.stopPropagation(); onChange(!checked); } }}>
        <span className="gc-custom-checkbox-square"><svg width="9" height="9" viewBox="0 0 10 10"><path d="m1.5 5.2 2.4 2.6 4.6-5.4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg></span>
      </span>
      <span className="gc-custom-checkbox-label">{label}</span>
    </div>
  );
}

/** The trial's radio: a circle that fills with a dot when selected; mutually exclusive within a group name. */
export function CustomRadio({ checked, onChange, label, disabled, className, groupName }: {
  checked: boolean; onChange: () => void; label: string; disabled?: boolean; className?: string; groupName?: string;
}): React.ReactElement {
  const ref = useRef<HTMLInputElement>(null);
  // TASK 152 (`.probe/t152/radios-official.json`): every trial dialog radio is a native input with
  // an explicit `tabindex="0"` AND a generated group `name` (`gc-radio-<seq>`). The shared name is
  // what produces the trial Tab walks (insertCells: unchecked→checked→OK, deleteCells: checked→OK) —
  // Chromium keeps ONE stop per named radio group and, from a focused unchecked member, Tab lands on
  // the checked member first. Without the name ours made all four radios stops.
  const ctxName = useContext(RadioNameContext);
  // TASK 152 round 4 (`rgprobe-official.json` insertCells): the trial's radio row is
  // `div.gc-radio-item > input.gc-radio-button + span(label)` wrapped by a
  // `div.gc-radio-attach` (the check/radio glyph holder) — reproduced so the accessible tree,
  // the wrapper boxes (16x14 rows) and the CSS hooks match the trial.
  // TASK 121 (measured on the trial's Go To Special): every radio of the dialog is its own Tab
  // stop (they are native `input.gc-radio-button` there, all tabIndex=0), the dialog opens on
  // the CHECKED radio, and the arrow keys move the selection.
  // TASK 148 (real-event DOM probe on the trial): the radio IS a native `input.gc-radio-button` —
  // appearance:none, borderless, transparent, 16x14, margin 1px, cursor default — with the label
  // as a sibling span, so the battery sees `input:radio:<label>` on both sides and the initial
  // focus lands on an `input` (value "on"), exactly like the trial.
  const move = (step: number): void => {
    const wrap = ref.current?.closest('.gc-custom-radio');
    if (!wrap) return;
    const group = radiosOf(wrap as HTMLElement).filter((radio) => !radio.classList.contains('disabled'));
    if (group.length < 2) return;
    const index = group.indexOf(wrap as HTMLElement);
    const next = group[(index + step + group.length) % group.length];
    const input = next?.querySelector<HTMLInputElement>('input');
    if (!next || !input || input.disabled) return;
    input.focus();
    // The sibling is a React component: activate it through a click on its own input.
    input.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  };
  return (
    <div className={`gc-custom-radio${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}${className ? ` ${className}` : ''}`}
      onClick={disabled ? undefined : () => { ref.current?.focus(); onChange(); }}>
      <input ref={ref} type="radio" className="gc-radio-button" aria-label={label} checked={checked} disabled={disabled}
        name={groupName ?? ctxName} tabIndex={0}
        onChange={() => onChange()}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (disabled) return;
          switch (event.key) {
            case 'ArrowDown': case 'ArrowRight':
              event.preventDefault(); event.stopPropagation();
              move(1);
              break;
            case 'ArrowUp': case 'ArrowLeft':
              event.preventDefault(); event.stopPropagation();
              move(-1);
              break;
            case ' ':
              // Keep the trial's Space selection but stopPropagation so the dialog's keyboard
              // model never submits (measured: Space does not close the dialog).
              event.preventDefault(); event.stopPropagation();
              onChange();
              break;
            default:
              break;
          }
        }} />
      <span className="gc-custom-radio-label">{label}</span>
    </div>
  );
}

/* TASK 152 (`.probe/t152/t2csteps-official.json`, step 1 `radiogroup:Delimited@30,123 82x48` and
 * step 3 `radiogroup:General@32,93 168x96`): the trial wraps a radio column in
 * `div[role=radiogroup].gc-radio-group` — a real control the DOM probe sees (labelled by its own
 * first row) — where ours laid the radios out bare. */
export function CustomRadioGroup({ children, className, name }: {
  children: React.ReactNode; className?: string; name?: string;
}): React.ReactElement {
  const gen = useId();
  return (
    <div role="radiogroup" className={`gc-radio-group${className ? ` ${className}` : ''}`}>
      <RadioNameContext.Provider value={name ?? `gc-radio${gen.replace(/:/g, '')}`}>{children}</RadioNameContext.Provider>
    </div>
  );
}

/* TASK 152 (`.probe/t152/t2csteps-official.json`, `dom.json`, `list.cjs extras`): the trial's
 * canvas/text-list widgets park their core clipboard helper INSIDE the dialog — one 166x36
 * textarea (and a second 164x34 one where the list also offers copy/paste), both at the VIEWPORT
 * origin, invisible but present in the layout tree (Name Manager got the same treatment in
 * TASK 148 for its filter editor). Without it the DOM probe reports those boxes as
 * official-only for Text to Columns, the CF rule editor and the CF Rules Manager. */
export function ParkedClipboardEditors({ second = false }: { second?: boolean }): React.ReactElement {
  return (
    <>
      {/* TASK 152 round 7 (battery T2C/cf textarea pair): the trial's 166x36 editor enumerates
        * first and matches :hover; the 164x34 sibling never does (it sits under the modal
        * overlay in the trial). pointer-events:none reproduces that hover pattern exactly. */}
      <textarea className="gc-parked-clipboard-editor" tabIndex={-1} aria-hidden="true" readOnly />
      {second && <textarea className="gc-parked-clipboard-editor gc-parked-clipboard-editor2" tabIndex={-1} aria-hidden="true" readOnly />}
    </>
  );
}

/** Every `.gc-custom-radio` sharing the closest container that holds more than one radio. */function radiosOf(el: HTMLElement): HTMLElement[] {
  let node: HTMLElement | null = el.parentElement;
  while (node) {
    const radios = Array.from(node.querySelectorAll<HTMLElement>('.gc-custom-radio'));
    if (radios.length > 1) return radios;
    node = node.parentElement;
  }
  return el.parentElement ? Array.from(el.parentElement.querySelectorAll<HTMLElement>('.gc-custom-radio')) : [];
}

/* TASK 152 (`domp-official.json` pageSetup/margins): the trial's numeric field is
 * `div > div.gc-spinner > input.spinner-input + span.gc-designer-input-group-addon >
 *  i[role=button aria-label=Increase] + i[role=button aria-label=Decrease]` — a borderless text
 *  input with a transparent 18x11 stacked arrow pair inside the field's right edge (ink #242424,
 *  cursor default, hover #f5f5f5; the FIELD frame is drawn by the wrapper, not the input).
 *  The dialog batteries key the arrows as `button:Increase`/`button:Decrease`, so ours must use
 *  the same accessible names. */
export function TrialSpinner({ value, onChange, ariaLabel, className, min = 0, max = 999, disabled, step = 1, freeText }: {
  value: number; onChange: (value: number) => void; ariaLabel: string; className?: string; min?: number; max?: number; disabled?: boolean;
  /** TASK 152 (pageSetup Margins): the trial's inch spinners step by 0.25 and keep decimals. */
  step?: number;
  /** TASK 152 (pageSetup Page): the trial's First page number field keeps non-numeric text ("Auto"). */
  freeText?: { text: string; onText: (text: string) => void };
}): React.ReactElement {
  const [text, setText] = useState(disabled ? '' : freeText ? freeText.text : String(value));
  useEffect(() => { setText(!disabled && freeText ? freeText.text : disabled ? '' : String(value)); }, [value, freeText?.text, disabled]);
  const clamp = (v: number): number => Math.min(max, Math.max(min, step < 1 ? Math.round(v * 100) / 100 : Math.round(v)));
  const commit = (): void => {
    if (freeText) { const n = Number(text); freeText.onText(text.trim() === '' || (Number.isFinite(n) && !/[a-z]/i.test(text)) ? String(Number.isFinite(n) ? clamp(n) : value) : text); return; }
    const n = step < 1 ? Number(text) : Math.round(Number(text));
    if (text.trim() === '' || !Number.isFinite(n)) setText(String(value));
    else { const next = clamp(n); setText(String(next)); onChange(next); }
  };
  const stepBy = (delta: number): void => {
    if (disabled) return;
    const current = Number(value);
    const next = clamp((Number.isFinite(current) ? current : min) + delta * step);
    if (freeText) freeText.onText(String(next)); else onChange(next);
  };
  return (
    <span className={`gc-trial-spin${disabled ? ' gc-component-disabled' : ''}${className ? ` ${className}` : ''}`}>
      <span className="gc-spinner">
        <input type="text" inputMode="decimal" className="spinner-input" aria-label={ariaLabel} value={text} disabled={disabled}
          onChange={(event) => { const next = event.target.value; setText(next); if (freeText) { freeText.onText(next); return; } const n = step < 1 ? Number(next) : Math.round(Number(next)); if (next.trim() !== '' && Number.isFinite(n)) onChange(clamp(n)); }}
          onBlur={commit}
          onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); commit(); } }} />
        <span className="gc-designer-input-group-addon">
          {/* TASK 152 (battery pageSetup tabs[*]): with "Adjust to:" selected the trial reports the
           * Fit-to spinners' 18x11 arrows disabled → the i[role=button] needs aria-disabled. */}
          <i role="button" tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined} aria-label={T('increase', 'Increase')} className="gc-trial-spin-up" onClick={disabled ? undefined : () => stepBy(1)} />
          <i role="button" tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined} aria-label={T('decrease', 'Decrease')} className="gc-trial-spin-down" onClick={disabled ? undefined : () => stepBy(-1)} />
        </span>
      </span>
    </span>
  );
}
