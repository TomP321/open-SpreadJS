import { currentStyle } from '../base.ts';
import {
  applyStyle,
  fontSizes,
  setBold,
  setItalic,
  setUnderline,
  setDoubleUnderline,
  setFontFamily,
  setFontSizePt,
  effectiveFontSizePt,
} from '../style-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyFontCommands: BuiltinAction = (
  d,
  name,
  args,
  _sheet,
  value,
) => {
  switch (name) {
    case 'fontWeight':
      setBold(d, args.value ?? false);
      return;
    case 'fontItalic':
      setItalic(d, args.value ?? false);
      return;
    case 'fontUnderline':
      setUnderline(d, args.value);
      return;
    case 'fontDoubleUnderline':
      setDoubleUnderline(d, args.value);
      return;
    /* Trial (TASK 75 sweep): the font combo setters apply the chosen value; a bare
     * execute (no value) is a no-op. The size steppers walk the ribbon size list
     * starting at the rounded current point size. */
    /* TASK 135 battery (fontFamily.hasExec class): a bare official execute with a
     * non-string value changes nothing — only the combo's string selection applies. */
    case 'fontFamily':
      if (typeof value !== 'string') return;
      setFontFamily(d, value);
      return;
    /* TASK 135 battery (fontSize wb paths): the official writes String(value)+'pt'
     * verbatim — a non-numeric payload lands in the style as-is (`{}pt` → it wrote
     * `[object Object]pt`), with no fallback to the current size. */
    case 'fontSize': {
      if (value === undefined) return;
      const parsed =
        typeof value === 'string' || typeof value === 'number'
          ? Number.parseFloat(String(value))
          : NaN;
      if (Number.isFinite(parsed)) setFontSizePt(d, parsed);
      else applyStyle(d, 'fontSize', `${String(value)}pt`);
      return;
    }
    case 'increaseFontsize': {
      const size = Math.round(effectiveFontSizePt(currentStyle(d)));
      const next = fontSizes.find((s) => s > size) ?? size + 1;
      setFontSizePt(d, next);
      return;
    }
    case 'decreaseFontsize': {
      const size = Math.round(effectiveFontSizePt(currentStyle(d)));
      const next =
        [...fontSizes].reverse().find((s) => s < size) ?? Math.max(1, size - 1);
      setFontSizePt(d, next);
      return;
    }
    /* Trial (TASK 75 sweep): backColor/foreColor are SETTERS driven by the picker value —
     * a bare execute (no value) leaves the workbook untouched. TASK 144 (battery keys): the
     * trial stores the value through its CSS-colour channel, so a non-string payload lands
     * in the style STRINGIFIED (`{}` → `"[object Object]"`). */
    case 'backColor':
      if (value === undefined) return;
      applyStyle(
        d,
        'backColor',
        typeof value === 'string' ? value : String(value),
      );
      return;
    case 'foreColor':
      if (value === undefined) return;
      applyStyle(
        d,
        'foreColor',
        typeof value === 'string' ? value : String(value),
      );
      return;
    default:
      return unhandledAction;
  }
};
