import type { CommandState } from '../types.ts';

export function applyFontAndAlignmentState(
  commandName: string,
  state: CommandState,
  style: Record<string, unknown>,
): boolean {
  switch (commandName) {
    case 'fontFamily':
      state.value = style.fontFamily ?? 'Calibri';
      break;
    case 'fontSize': {
      const raw = String(style.fontSize ?? '');
      const numeric = Number.parseFloat(raw) || 11;
      state.value = raw.endsWith('px')
        ? Math.round(numeric * 0.75 * 100) / 100
        : numeric;
      // TASK 135 battery: the official fontSize getState answers checked=true
      // (and no `value`, stripped at the registry mirror).
      state.checked = true;
      break;
    }
    case 'fontWeight':
      state.checked = /bold|[6-9]00/.test(String(style.fontWeight ?? ''));
      break;
    case 'fontItalic':
      state.checked = /italic|oblique/.test(String(style.fontStyle ?? ''));
      break;
    // TASK 90: `textDecoration` is the numeric TextDecorationType mask (underline 1, lineThrough
    // 2, overline 4, doubleUnderline 8, accounting 16/32) — the string test these cases used never
    // matched a number, so the ribbon checkboxes stayed unchecked and their click wrote the wrong
    // next state.
    case 'fontUnderline':
      state.checked =
        (Number(style.textDecoration ?? 0) & 1) !== 0 &&
        (Number(style.textDecoration ?? 0) & 8) === 0;
      break;
    case 'fontDoubleUnderline':
      state.checked = (Number(style.textDecoration ?? 0) & 8) !== 0;
      break;
    case 'wrapText':
      state.checked = !!style.wordWrap;
      break;
    case 'topAlign':
      state.checked = Number(style.vAlign ?? 0) === 0;
      break;
    case 'middleAlign':
      state.checked = Number(style.vAlign) === 1;
      break;
    case 'bottomAlign':
      state.checked = Number(style.vAlign) === 2;
      break;
    case 'leftAlign':
      state.checked = Number(style.hAlign) === 0;
      break;
    case 'centerAlign':
      state.checked = Number(style.hAlign) === 1;
      break;
    case 'rightAlign':
      state.checked = Number(style.hAlign) === 2;
      break;
    default:
      return false;
  }
  return true;
}
