import type { JsonRecord } from './types.ts';
import { colorText, colorObject } from './chart-colors.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function chartPlotStyle<T extends Chart>(
  receiver: T,
  value?: JsonRecord,
): JsonRecord | T {
  const state = chartState(receiver);
  const area = state._space.chart.plotArea;
  if (value === undefined) {
    const out: JsonRecord = {
      backColor: area.spPr?.solidFill ? colorText(area.spPr.solidFill) : '',
      backColorTransparency: 0,
      border: {
        color: area.spPr?.ln?.solidFill
          ? colorText(area.spPr.ln.solidFill)
          : '',
        transparency: 0,
        width: Number(area.spPr?.ln?.w ?? 1),
        dashStyle: Number(area.spPr?.ln?.prstDash ?? 0),
      },
    };
    const manual = area.layout?.manualLayout;
    if (manual)
      out.layout = {
        x: manual.x,
        y: manual.y,
        width: manual.w,
        height: manual.h,
      };
    return out;
  }
  if (value.layout) {
    const l: JsonRecord = value.layout;
    area.layout = {
      manualLayout: {
        x: Number(l.x ?? 0),
        y: Number(l.y ?? 0),
        w: Number(l.width ?? 0),
        h: Number(l.height ?? 0),
        xMode: 0,
        yMode: 0,
        layoutTarget: 0,
      },
    };
    area.spPr = { noFill: true, ln: { noFill: true } };
  }
  if (value.backColor !== undefined) {
    area.spPr = area.spPr ?? {};
    const obj = colorObject(value.backColor);
    if (!obj) {
      area.spPr.noFill = true;
      delete area.spPr.solidFill;
    } else {
      delete area.spPr.noFill;
      area.spPr.solidFill = obj;
    }
  }
  if (value.border) {
    area.spPr = area.spPr ?? {};
    area.spPr.ln = area.spPr.ln ?? {};
    if (value.border.color !== undefined) {
      const obj = colorObject(value.border.color);
      if (obj) {
        delete area.spPr.ln.noFill;
        area.spPr.ln.solidFill = obj;
      } else area.spPr.ln.noFill = true;
    }
    if (value.border.width !== undefined)
      area.spPr.ln.w = Number(value.border.width);
  }
  state._changed();
  return receiver;
}
