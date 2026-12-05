import type { CommandState } from '../types.ts';

export function applyNumberFormatState(
  commandName: string,
  state: CommandState,
  style: Record<string, unknown>,
  format: string,
): boolean {
  switch (commandName) {
    /* ---- TASK 135 battery: command-state contracts measured on the official ---- */
    case 'angleCounterclockwise':
    case 'angleClockwise':
    case 'verticalText':
    case 'rotateTextUp':
    case 'rotateTextDown':
      // After any rotate execute the official reads checked=true (the selection text is
      // no longer horizontal); with the default style all five read false.
      state.checked =
        style.isVerticalText === true ||
        Number(style.textOrientation ?? 0) !== 0;
      break;
    case 'formatGeneral':
      state.checked = format === 'General' || !format;
      break;
    case 'numberFormat':
      state.checked = format === '0.00';
      break;
    case 'currencyFormat':
      state.checked = format === '[$$-409]#,##0.00';
      break;
    case 'accountingFormat':
      state.checked = format.startsWith('_([$$-409]');
      break;
    case 'shortDateFormat':
    case 'longDateformat':
      // TASK 135 battery (postState.checked): the official reports these quick date buttons
      // UNCHECKED (checked=false) both before and immediately after applying m/d/yyyy — its
      // getState for them does not reflect the cell's formatter. So answer checked=false
      // explicitly (matching the official) instead of the formatter-based check.
      state.checked = false;
      break;
    case 'timeFormat':
      state.checked = format.startsWith('[$-409]h:mm:ss');
      break;
    case 'percentageFormat':
      state.checked = format === '0.00%';
      break;
    case 'fractionFormat':
      state.checked = format === '# ?/?';
      break;
    case 'scientificFormat':
      state.checked = format === '0.00E+00';
      break;
    case 'textFormat':
      state.checked = format === '@';
      break;
    default:
      return false;
  }
  return true;
}
