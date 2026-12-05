import type { JsonRecord } from './types.ts';
import { GETTER_DEFAULTS, txPr } from './defaults.ts';
import { colorObjectToGetter, userColorToObject } from './tokens.ts';
import { clone, rPrOf, setTxSize } from './accessors-text.ts';

export function getLegend(space: JsonRecord, loaded = false): JsonRecord {
  const legend = space.chart.legend;
  // With no legend node the trial reports only visibility + position + a null border.
  if (!legend) return { visible: false, position: 2, borderStyle: null };
  const out = clone(GETTER_DEFAULTS.legend);
  if (loaded) out.borderStyle = { transparency: 0, color: '', dashStyle: 0 };
  out.position = Number(legend.legendPos ?? 4);
  if (legend.txPr) out.fontSize = Number(rPrOf(legend.txPr)?.sz ?? 12);
  if (legend.spPr?.solidFill)
    out.backColor = colorObjectToGetter(legend.spPr.solidFill);
  return out;
}

export function setLegend(space: JsonRecord, options: JsonRecord): void {
  const visible = options.visible === undefined ? true : !!options.visible;
  if (!visible) {
    delete space.chart.legend;
    return;
  }
  if (space.chart.legend === undefined && options.visible === true) {
    space.chart.legend = {
      legendPos: Number(options.position ?? 2),
      spPr: { noFill: true, ln: { noFill: true } },
      txPr: txPr(12, true),
    };
  }
  const legend = (space.chart.legend ??= {
    legendPos: 4,
    spPr: { noFill: true, ln: { noFill: true } },
    txPr: txPr(12, true),
  });
  if (options.position !== undefined)
    legend.legendPos = Number(options.position);
  if (options.fontSize !== undefined)
    setTxSize(legend.txPr, Number(options.fontSize));
  if (options.backColor !== undefined) {
    const back = userColorToObject(options.backColor);
    if (!back) legend.spPr = { ...(legend.spPr ?? {}), noFill: true };
    else {
      delete legend.spPr?.noFill;
      legend.spPr = { ...(legend.spPr ?? {}), solidFill: back };
    }
  }
}
