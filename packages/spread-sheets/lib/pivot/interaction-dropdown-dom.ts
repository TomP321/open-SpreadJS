import { ltext } from '../localization.ts';

export const FONT =
  '13px Calibri, Candara, Segoe, "Segoe UI", Optima, Arial, sans-serif';

export function styleDropdown(panel: HTMLElement): void {
  Object.assign(panel.style, {
    position: 'absolute',
    zIndex: '90',
    background: '#ffffff',
    border: '1px solid #c0c0c0',
    boxShadow: '2px 3px 6px rgba(0,0,0,0.25)',
    font: FONT,
    color: '#333',
    padding: '6px 8px',
    boxSizing: 'border-box',
    userSelect: 'none',
    lineHeight: '22px',
    minWidth: '240px',
  } satisfies Partial<CSSStyleDeclaration>);
}

export function dropRow(
  text: string,
  opts: { disabled?: boolean; indent?: number; icon?: string } = {},
): HTMLDivElement {
  const row = document.createElement('div');
  row.style.cssText =
    `padding:2px 6px;cursor:${opts.disabled ? 'default' : 'pointer'};color:${opts.disabled ? '#a6a6a6' : '#333'};` +
    'white-space:nowrap;display:flex;align-items:center;gap:6px;';
  if (opts.indent) row.style.paddingLeft = `${6 + opts.indent * 16}px`;
  if (opts.icon) {
    const icon = document.createElement('span');
    icon.textContent = opts.icon;
    icon.style.cssText =
      'width:16px;text-align:center;color:#5b7fae;font-size:11px;';
    row.append(icon);
  }
  const label = document.createElement('span');
  label.textContent = text;
  row.append(label);
  if (!opts.disabled)
    row.addEventListener('mouseenter', () => {
      row.style.background = '#e8f0f8';
    });
  row.addEventListener('mouseleave', () => {
    row.style.background = '';
  });
  return row;
}

export function addSubmenuArrow(row: HTMLElement): void {
  const arrow = document.createElement('span');
  arrow.textContent = '▸';
  arrow.style.cssText = 'margin-left:auto;color:#666;';
  row.append(arrow);
}

export const ptext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
): string => ltext(`pivotMenu.${key}`, fallback, ...args);
