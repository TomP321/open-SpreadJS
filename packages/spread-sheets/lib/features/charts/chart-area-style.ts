import type { JsonRecord } from './types.ts';
import { colorText, colorObject } from './chart-colors.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function chartAreaStyle<T extends Chart>(
  receiver: T,
  value?: JsonRecord,
): JsonRecord | T {
  const state = chartState(receiver);
  if (value === undefined) {
    const spPr = state._space.spPr ?? {};
    const out: JsonRecord = {
      backColor: spPr.solidFill ? colorText(spPr.solidFill) : 'background 1 0',
      backColorTransparency: 0,
      color: 'text 1 35',
      transparency: 0,
      fontFamily: 'Calibri',
      fontSize: 13.33,
      border: {
        color: spPr.ln?.solidFill ? colorText(spPr.ln.solidFill) : 'text 1 85',
        transparency: 0,
        width: Number(spPr.ln?.w ?? 1),
        dashStyle: Number(spPr.ln?.prstDash ?? 0),
      },
    };
    return out;
  }
  const spPr = (state._space.spPr ??= {});
  if (value.backColor !== undefined) {
    if (value.backColor === 'transparent' || value.backColor === '')
      spPr.solidFill = { schemeClr: { val: 0 } };
    else spPr.solidFill = colorObject(value.backColor);
  }
  if (value.border) {
    spPr.ln = spPr.ln ?? {};
    if (value.border.color !== undefined)
      spPr.ln.solidFill = colorObject(value.border.color);
    if (value.border.width !== undefined)
      spPr.ln.w = Number(value.border.width);
    if (value.border.dashStyle !== undefined)
      spPr.ln.prstDash = Number(value.border.dashStyle);
  }
  state._changed();
  return receiver;
}
