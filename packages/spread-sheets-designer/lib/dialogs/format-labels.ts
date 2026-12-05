import type { DesignerApi as Designer } from '../designer-api.ts';
import { resolveText, uiKey } from '../resolve.ts';

/** TASK 87: labels that exist in the resource tree (`formatDialog.*`) follow the
 * loaded language package; the English defaults keep the current rendering. */
export const fmt = (
  designer: Designer,
  key: string,
  fallback: string,
): string =>
  resolveText(`\${res.formatDialog.${key}}`, designer.resources) || fallback;

/** TASK 87: localized display text for a data-bearing English name (the raw value stays
 * in state/data; only the rendering follows the loaded language package). */
export const displayName = (
  designer: Designer,
  name: string,
  tree = 'dialogs',
): string =>
  resolveText(`\${res.${tree}.${uiKey(name)}}`, designer.resources) || name;

/** TASK 122: Currency/Accounting "Symbol:" combo — the currency glyph prefix stays, the
 * locale name follows the loaded language package (`dialogs.<uiKey>`). */
export const symbolLabel = (designer: Designer, item: string): string => {
  const m = /^([$¥₩]?\s*)(.*)$/.exec(item);
  return m
    ? `${m[1]}${displayName(designer, m[2])}`
    : displayName(designer, item);
};

/** TASK 122: plain number text (General/Text samples) with the active culture's decimal separator. */
export function plainNumberText(
  value: unknown,
  decimalSeparator: string | undefined,
): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const text = String(value);
    return decimalSeparator && decimalSeparator !== '.'
      ? text.split('.').join(decimalSeparator)
      : text;
  }
  return String(value ?? '');
}

/** Fill palette: 'Accent 1 80' = theme name + tint; translate the name, keep the tint. */
export const paletteName = (designer: Designer, token: string): string => {
  const m = /^(.*) (-?\d+)$/.exec(token);
  return m
    ? `${displayName(designer, m[1], 'themeColorNames')} ${m[2]}`
    : displayName(designer, token, 'themeColorNames');
};
