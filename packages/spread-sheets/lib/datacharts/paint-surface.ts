import type { DataChart } from './data-chart.ts';
import { readRows, modelFingerprint } from './paint-table.ts';
import { buildChartModel } from './paint-model.ts';
import { blankModel } from './paint-placeholder.ts';
import type { ChartModel } from './paint-types.ts';
import { css, font, paletteFor } from './paint-style.ts';
import { paintPlot } from './paint-dispatch.ts';

export function paintDataChartSurface(
  chart: DataChart,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  ctx.clearRect(0, 0, width, height);
  const config = chart._liveConfig();
  const rows = readRows(chart);
  const fingerprint = modelFingerprint(chart);
  if (chart._paintFingerprint !== fingerprint || !chart._paintModel) {
    chart._paintModel = rows
      ? buildChartModel(chart, rows)
      : blankModel(String(config.plots?.[0]?.type ?? 'Column'));
    chart._paintFingerprint = fingerprint;
  }
  // The public internal cache is unknown; both producers above return ChartModel.
  const model = chart._paintModel as ChartModel;
  const dv = config.config?.dvStyle;
  ctx.fillStyle = css(dv?.fill, '#ffffff');
  ctx.fillRect(0, 0, width, height);

  // Header band. Trial (measured): the header comes from the config as it
  // exists when the chart FIRST paints (the add()-stamped defaults, or the
  // config given before the first render); a header added by a LATER
  // setChartConfig updates getChartConfig but is never painted
  // (header-title crop). Band = padding.top + 1.5*fontSize + padding.bottom
  // when the header carries an explicit padding, otherwise 0 (the RT title
  // overlaps the plot); the title baseline sits at padding.top + fontSize,
  // and the plot area additionally starts plotAreas[0].padding.top lower
  // (bare-default: 12 + 47.5 + 10 = 69.5 gridline top).
  if (chart._paintedHeader === undefined) {
    const liveHeader = config.config?.header;
    // JSON cloning preserves the captured header but erases its static type.
    chart._paintedHeader = liveHeader
      ? (JSON.parse(JSON.stringify(liveHeader)) as NonNullable<
          typeof chart._paintedHeader
        >)
      : null;
  }
  const header = chart._paintedHeader ?? undefined;
  let top = 0;
  if (header?.title) {
    const style = header.textStyle;
    const size = Number(style?.fontSize ?? 14);
    ctx.font = font(style, 14);
    const padTop = Number(header.padding?.top ?? 0);
    const padBottom = Number(header.padding?.bottom ?? 0);
    const bandH = header.padding ? padTop + size * 1.5 + padBottom : 0;
    ctx.fillStyle = css(style?.color, '#555555');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    // Baseline at box-y padTop + fontSize (canvas is 4 px inside the box).
    ctx.fillText(
      String(header.title),
      width / 2,
      top + padTop + size - 4,
      width - 2 * Number(header.padding?.left ?? 10),
    );
    top += bandH;
  }
  top += Number(config.config?.plotAreas?.[0]?.padding?.top ?? 0);

  const plotConfig = model.plots[0]?.plot.config;
  const palette = paletteFor(
    model.plots[0]?.plot ?? {},
    config.config?.palette,
  );
  for (const bound of model.plots) {
    paintPlot(
      chart,
      ctx,
      bound,
      { x: 0, y: top, width, height: height - top },
      palette,
      config,
    );
  }

  // dvStyle stroke on top of everything (the chart frame).
  const stroke = dv?.stroke ? css(dv.stroke, '#d8d8d8') : '#d8d8d8';
  const strokeWidth = Number(dv?.strokeWidth ?? 1);
  if (strokeWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.strokeRect(
      strokeWidth / 2,
      strokeWidth / 2,
      Math.max(1, width - strokeWidth),
      Math.max(1, height - strokeWidth),
    );
  }
  void plotConfig;
}
