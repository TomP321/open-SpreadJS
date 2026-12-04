import type React from 'react';

/** The CSS of the trial's style swatch (dialog preview and list cell). */
export function cellStateSwatchCss(style: Record<string, unknown>): React.CSSProperties {
  const font = String(style.font ?? '');
  const rawSize = style.fontSize === undefined ? undefined : String(style.fontSize);
  const size = rawSize === undefined ? undefined
    : /px$/i.test(rawSize) ? rawSize : /pt$/i.test(rawSize) ? `${Number(rawSize.replace(/pt$/i, '')) * 4 / 3}px` : rawSize;
  const family = (style.fontFamily as string) ?? /Calibri|Arial|Tahoma|Georgia|Cambria/.exec(font)?.[0];
  return {
    background: (style.backColor as string) ?? '#ffffff',
    color: (style.foreColor as string) ?? '#000000',
    fontWeight: /bold|[6-9]00/.test(String(style.fontWeight ?? font)) ? 'bold' : 'normal',
    fontStyle: /italic|oblique/.test(String(style.fontStyle ?? font)) ? 'italic' : 'normal',
    fontFamily: family,
    fontSize: size,
    textDecoration: Number(style.textDecoration ?? 0) & 2 ? 'line-through' : undefined,
  };
}
