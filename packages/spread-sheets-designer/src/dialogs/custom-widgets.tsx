/*
 * The designer's own dropdown and checkbox widgets, as the trial renders them
 * (black box): a bordered field with the current text and a small boxed
 * triangle button on the right, a popup list for choosing; a square checkbox
 * with our own check glyph. Used by the Sort dialog and the Name Manager so
 * they no longer rely on the native <select>/<input> look.
 */
import React, { useEffect, useId, useRef, useState } from 'react';

export interface CustomOption { text: string; value: unknown }

/** The trial's dropdown: read-only text field + boxed triangle + popup list. */
export function CustomSelect({ value, options, onChange, className, ariaLabel, disabled, style, swatchStyle }: {
  value: unknown; options: CustomOption[]; onChange: (value: unknown) => void;
  className?: string; ariaLabel?: string; disabled?: boolean; style?: React.CSSProperties;
  /** TASK 146: when set, the field shows a colour swatch (the trial's colour-combo preview). */
  swatchStyle?: React.CSSProperties;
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
      <div className="gc-custom-select-field" role="combobox" aria-expanded={open} aria-haspopup="listbox" aria-label={ariaLabel} aria-disabled={disabled || undefined} aria-activedescendant={open ? `${id}-option-${active}` : undefined} tabIndex={disabled ? -1 : 0}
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
        <div className="gc-custom-select-list" role="listbox" aria-label={ariaLabel}>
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

/** The trial's checkbox: a square with an inset border and our own check glyph. */
export function CustomCheckbox({ checked, onChange, label, disabled, className }: {
  checked: boolean; onChange: (value: boolean) => void; label: string; disabled?: boolean; className?: string;
}): React.ReactElement {
  // TASK 70 (measured on the trial's Move or Copy dialog): the `role=checkbox` element is the
  // 16x19 BOX next to the label (a `.check-box-container` with a 16x16 visual inside), not a
  // wrapper around the text — the paired layout gate measures it and the label sits outside.
  // The click handler stays on the wrapper (label clicks bubble); keyboard focus is on the box.
  // TASK 148 (real-event DOM probe on the trial): every `.check-box-container` carries
  // tabIndex=-1 — the trial's check boxes are NOT Tab stops (click only); we keep the Space
  // handler so programmatic key events (and assistive tech that focuses the box) still work.
  return (
    <div className={`gc-custom-checkbox${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}${className ? ` ${className}` : ''}`}
      onClick={disabled ? undefined : () => onChange(!checked)}>
      <span role="checkbox" aria-checked={checked} aria-label={label} aria-disabled={disabled || undefined} tabIndex={-1}
        className={`gc-custom-checkbox-box${checked ? ' checked' : ''}`}
        onKeyDown={(event) => { if (!disabled && event.key === ' ') { event.preventDefault(); event.stopPropagation(); onChange(!checked); } }}>
        <span className="gc-custom-checkbox-square"><svg width="9" height="9" viewBox="0 0 10 10"><path d="m1.5 5.2 2.4 2.6 4.6-5.4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg></span>
      </span>
      <span className="gc-custom-checkbox-label">{label}</span>
    </div>
  );
}

/** The trial's radio: a circle that fills with a dot when selected; mutually exclusive within a group name. */
export function CustomRadio({ checked, onChange, label, disabled, className }: {
  checked: boolean; onChange: () => void; label: string; disabled?: boolean; className?: string;
}): React.ReactElement {
  const ref = useRef<HTMLInputElement>(null);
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

/** Every `.gc-custom-radio` sharing the closest container that holds more than one radio. */
function radiosOf(el: HTMLElement): HTMLElement[] {
  let node: HTMLElement | null = el.parentElement;
  while (node) {
    const radios = Array.from(node.querySelectorAll<HTMLElement>('.gc-custom-radio'));
    if (radios.length > 1) return radios;
    node = node.parentElement;
  }
  return el.parentElement ? Array.from(el.parentElement.querySelectorAll<HTMLElement>('.gc-custom-radio')) : [];
}
