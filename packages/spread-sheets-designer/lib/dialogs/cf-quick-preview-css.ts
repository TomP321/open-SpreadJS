import type { GlobalToken } from 'antd';
import React from 'react';

/** The live preview of the preset the "with" combo selects: our own 20 px square that
 *  paints the rule's fill, text colour and border (no bitmap, drawn from the style). */
export function quickPreviewCss(
  style: Record<string, unknown> | undefined,
  token: GlobalToken,
): React.CSSProperties {
  // The dynamic style record carries a LineBorder-shaped value in these slots.
  const border = (style?.borderLeft ?? style?.borderTop) as
    { color?: string; style?: number } | undefined;
  const css: React.CSSProperties = {
    // The style's fill is a CSS colour string when present.
    background:
      (style?.backColor as string | undefined) ?? token.colorBgContainer,
    // The style's text colour is likewise an optional CSS string.
    color: (style?.foreColor as string | undefined) ?? token.colorText,
    border: `1px solid ${border && Number(border.style) && border.color ? border.color : token.colorBorder}`,
  };
  if (border && Number(border.style))
    css.boxShadow = `inset 0 0 0 1px ${border.color ?? token.colorBorder}`;
  return css;
}
