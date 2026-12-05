import type React from 'react';

/** The CSS of the trial's style swatch (dialog preview and list cell). */
export function cellStateSwatchCss(
  style: Record<string, unknown>,
): React.CSSProperties {
  const font = String(style.font ?? '');
  const rawSize =
    style.fontSize === undefined ? undefined : String(style.fontSize);
  let size = rawSize;
  if (rawSize !== undefined && !/px$/i.test(rawSize) && /pt$/i.test(rawSize)) {
    size = `${(Number(rawSize.replace(/pt$/i, '')) * 4) / 3}px`;
  }
  // The stored Format Cells style carries optional CSS font and colour strings.
  const family =
    (style.fontFamily as string | undefined) ??
    /Calibri|Arial|Tahoma|Georgia|Cambria/.exec(font)?.[0];
  return {
    // Colour slots in the style record are CSS strings when present.
    background: (style.backColor as string | undefined) ?? '#ffffff',
    // The foreground slot uses the same style record contract.
    color: (style.foreColor as string | undefined) ?? '#000000',
    fontWeight: /bold|[6-9]00/.test(String(style.fontWeight ?? font))
      ? 'bold'
      : 'normal',
    fontStyle: /italic|oblique/.test(String(style.fontStyle ?? font))
      ? 'italic'
      : 'normal',
    fontFamily: family,
    fontSize: size,
    textDecoration:
      Number(style.textDecoration ?? 0) & 2 ? 'line-through' : undefined,
  };
}
