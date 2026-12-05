import { Style } from '../primitives.ts';

/**
 * TASK 136 (battery key copyTo-all / moveTo-all, `.probe/t136/batt2-official.json`): when the style
 * bit is set, the official writes the SOURCE CELL'S FULL cell style onto the target, including the
 * cell-level defaults it materialises for every copied cell: hAlign 3 (general), vAlign 0 (top),
 * themeFont "Body", imeMode 1. Cells copied with other bits keep no style record.
 */
export function materializeCopyStyle(style: unknown): Style {
  const base =
    typeof style === 'string'
      ? Object.assign(new Style(), { parentName: style })
      : style;
  const source =
    base instanceof Style
      ? base.clone()
      : Object.assign(new Style(), base ?? {});
  if (source.hAlign === undefined || source.hAlign === null) source.hAlign = 3;
  if (source.vAlign === undefined || source.vAlign === null) source.vAlign = 0;
  if (source.themeFont === undefined || source.themeFont === null)
    source.themeFont = 'Body';
  if (source.imeMode === undefined || source.imeMode === null)
    source.imeMode = 1;
  return source;
}
