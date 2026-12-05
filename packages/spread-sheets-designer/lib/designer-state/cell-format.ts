import type { CommandState } from '../types.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { SelectionRange } from '../core-internals.ts';
import { localizedText } from '../resolve.ts';
import { categoryForFormat } from './format-category.ts';

export function applyCellFormatState(
  commandName: string,
  state: CommandState,
  d: Designer,
  style: Record<string, unknown>,
  format: string,
  span: SelectionRange | null,
): boolean {
  switch (commandName) {
    case 'ribbonNumberFormat':
      state.value = format === 'General' || !format ? 'General' : format;
      state.text = localizedText(
        d.resources,
        format === 'General' || !format ? 'General' : categoryForFormat(format),
        'ribbon.home',
      );
      // TASK 135 battery: checked=true in the official getState (no `value` — the
      // registry mirror strips it; the combo display keeps the internal state).
      state.checked = true;
      break;
    case 'backColor':
      // CommandState declares a string; the legacy state forwards the core color verbatim.
      state.color = (style.backColor as string | undefined) ?? 'transparent';
      // TASK 135 battery: the official color-picker buttons report checked=true.
      state.checked = true;
      break;
    case 'foreColor':
      // The dynamic style record does not carry the color property type.
      state.color = (style.foreColor as string | undefined) ?? '#000000';
      state.checked = true;
      break;
    case 'formatPainter':
      state.checked = !!d._formatPainterStyle;
      break;
    case 'mergeCenterButton':
    case 'mergeCenter':
      state.checked = !!span;
      break;
    default:
      return false;
  }
  return true;
}
