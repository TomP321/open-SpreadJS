import type { JsonRecord } from './types.ts';
import { GroupType } from './types.ts';
import { colorObjectToGetter } from './tokens.ts';
import { DEFAULT_COLOR_LIST } from './color-schemes.ts';
import type { ChartLike } from './series-model.ts';

export function seriesColor(chart: ChartLike, ser: JsonRecord, group?: JsonRecord): string {
  if (ser.spPr?.solidFill) return colorObjectToGetter(ser.spPr.solidFill);
  // A line series without an explicit fill paints black (trial behaviour).
  if (group && group.chartType === GroupType.line) return 'rgb(0,0,0)';
  const list = (chart._space.colorScheme?.[1] as string[] | undefined)?.length ? (chart._space.colorScheme[1] as string[]) : DEFAULT_COLOR_LIST;
  return list[Number(ser.idx ?? 0) % list.length] ?? list[0];
}

export function borderFor(chart: ChartLike, group: JsonRecord, ser: JsonRecord): JsonRecord {
  const ln = ser.spPr?.ln;
  const lineFamily = group.chartType === GroupType.line;
  const scatter = group.chartType === GroupType.scatter;
  const radar = group.chartType === GroupType.radar;
  const stock = group.chartType === GroupType.stock;
  const pie = group.chartType === GroupType.pie || group.chartType === GroupType.doughnut;
  const width = Number(ln?.w ?? (lineFamily || scatter || stock || pie ? 2 : 0));
  // Line borders fall back to the palette colour even when the fill is black.
  // Radar lines do the same, but only while the line is visible (trial:
  // radarFilled with `ln {w:0}` still reports the plain black default).
  // Stock series report the line-style default `{color:'',width:2}`.
  const list = (chart._space.colorScheme?.[1] as string[] | undefined)?.length ? (chart._space.colorScheme[1] as string[]) : DEFAULT_COLOR_LIST;
  const fallback = stock ? ''
    : lineFamily || scatter ? (list[Number(ser.idx ?? 0) % list.length] ?? 'accent 1 0')
    : radar ? (width > 0 ? (list[Number(ser.idx ?? 0) % list.length] ?? 'accent 1 0') : 'rgb(0,0,0)')
    : pie ? 'rgb(255,255,255)' : 'rgb(0,0,0)';
  const color = ln?.solidFill ? colorObjectToGetter(ln.solidFill) : ln?.noFill ? '' : fallback;
  return { color, transparency: 0, lineType: Number(ln?.prstDash ?? 0), width };
}

export function markerSymbol(chart: ChartLike, group: JsonRecord, ser: JsonRecord): JsonRecord | undefined {
  const marker = ser.marker;
  if (!marker || marker.symbol === undefined || marker.symbol === 4) return undefined;
  const color = seriesColor(chart, ser);
  return {
    fill: color, fillColorTransparency: 0, size: Number(marker.size ?? 7), shape: Number(marker.symbol),
    border: { color: marker.spPr?.ln?.solidFill ? colorObjectToGetter(marker.spPr.ln.solidFill) : color, colorTransparency: 0, width: 1, lineType: 0 },
  };
}
