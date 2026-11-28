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
export function CustomSelect({ value, options, onChange, className, ariaLabel, disabled, style }: {
  value: unknown; options: CustomOption[]; onChange: (value: unknown) => void;
  className?: string; ariaLabel?: string; disabled?: boolean; style?: React.CSSProperties;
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
    if (option) onChange(option.value);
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
        <span className="gc-custom-select-text">{current?.text ?? ''}</span>
        <span className="gc-custom-select-arrow" aria-hidden="true"><i /></span>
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
  return (
    <div className={`gc-custom-checkbox${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}${className ? ` ${className}` : ''}`}
      onClick={disabled ? undefined : () => onChange(!checked)}>
      <span role="checkbox" aria-checked={checked} aria-label={label} aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : 0}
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
  const ref = useRef<HTMLDivElement>(null);
  // TASK 121 (measured on the trial's Go To Special): every radio of the dialog is its own Tab
  // stop (they are native `input.gc-radio-button` there, all tabIndex=0), the dialog opens on
  // the CHECKED radio, and the arrow keys move the selection. Our radios keep the same walk;
  // the arrows are wired explicitly (our radios are divs, not native inputs).
  const move = (step: number): void => {
    const el = ref.current;
    if (!el) return;
    const group = radiosOf(el).filter((radio) => !radio.classList.contains('disabled'));
    if (group.length < 2) return;
    const index = group.indexOf(el);
    const next = group[(index + step + group.length) % group.length];
    if (!next) return;
    next.focus();
    // The sibling is a React component: activate it through a click on its own handler.
    next.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  };
  return (
    <div ref={ref} role="radio" aria-checked={checked} aria-label={label} aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : 0}
      className={`gc-custom-radio${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}${className ? ` ${className}` : ''}`}
      onClick={disabled ? undefined : () => onChange()}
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
            event.preventDefault(); event.stopPropagation();
            onChange();
            break;
          default:
            break;
        }
      }}>
      <span className="gc-custom-radio-box" aria-hidden="true"><i /></span>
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
