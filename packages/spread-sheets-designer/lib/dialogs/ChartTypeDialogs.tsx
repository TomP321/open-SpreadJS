/* Change Chart Type dialog (TASK 65 item 3, the trial's "Custom Combination"
 * editor). Layout measured black-box on the running v19 trial (docs/STATUS.md,
 * TASK 65): ~640 x 500 dialog, a category list on the left (Column, Line, Pie,
 * Bar, Area, X Y(Scatter), Stock, Radar, Sunburst, TreeMap, Funnel, Waterfall,
 * Combo), a row of small type tiles on the right with the selected tile's
 * caption below; the Combo category carries the three gallery presets plus
 * "Custom Combination", whose tile shows "Choose the chart type and axis for
 * your data series:" with one row per series (a chart-type combo + a Secondary
 * Axis checkbox). All tile art is our own inline SVG geometry, sized to the
 * measured tile box; series changes go through the public `chart.series()` API
 * with a per-series `chartType`/`axisGroup`, exactly like the trial's insert. */
import React, { useEffect, useRef } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { chartsNamespace } from '../core-internals.ts';
import { CustomSelect } from './custom-widgets.tsx';
import { uiKey } from '../resolve.ts';
import { T } from './t.ts';

/** Category rows of the trial's left list, in its order. */
export const CHART_TYPE_CATEGORIES = [
  'Column', 'Line', 'Pie', 'Bar', 'Area', 'X Y(Scatter)', 'Stock', 'Radar', 'Sunburst', 'TreeMap', 'Funnel', 'Waterfall', 'Combo',
];

/** Tile kinds the small preview painter knows (own vector art per kind). */
export type ChartTileKind = 'column' | 'columnStacked' | 'bar' | 'line' | 'lineStacked' | 'area' | 'areaStacked' | 'pie' | 'doughnut' | 'scatter' | 'scatterLines' | 'comboColumnLine' | 'comboColumnLineAxis' | 'comboAreaColumn' | 'comboCustom' | 'radar' | 'treemap';

/** One dialog tile: its caption, the public `ChartType` name it applies, and its art. */
export interface ChartTile {
  label: string;
  /** The `Charts.ChartType` member name (single-type change). */
  typeName?: string;
  kind: ChartTileKind;
  /** Combo preset: the two plot groups (see `COMBO_CHART_PLAN` in commands/insert.ts). */
  plan?: { first: string; second: string; axisGroup: number };
  /** The Custom Combination tile: shows the per-series editor. */
  custom?: boolean;
}

/** Tiles per category (the trial's set, filtered to the types our engine draws). */
export const CHART_TYPE_TILES: Record<string, ChartTile[]> = {
  Column: [
    { label: 'Clustered Column', typeName: 'columnClustered', kind: 'column' },
    { label: 'Stacked Column', typeName: 'columnStacked', kind: 'columnStacked' },
    { label: '100% Stacked Column', typeName: 'columnStacked100', kind: 'columnStacked' },
  ],
  Line: [
    { label: 'Line', typeName: 'line', kind: 'line' },
    { label: 'Stacked Line', typeName: 'lineStacked', kind: 'lineStacked' },
    { label: 'Line with Markers', typeName: 'lineMarkers', kind: 'line' },
  ],
  Pie: [
    { label: 'Pie', typeName: 'pie', kind: 'pie' },
    { label: 'Doughnut', typeName: 'doughnut', kind: 'doughnut' },
  ],
  Bar: [
    { label: 'Clustered Bar', typeName: 'barClustered', kind: 'bar' },
    { label: 'Stacked Bar', typeName: 'barStacked', kind: 'bar' },
    { label: '100% Stacked Bar', typeName: 'barStacked100', kind: 'bar' },
  ],
  Area: [
    { label: 'Area', typeName: 'area', kind: 'area' },
    { label: 'Stacked Area', typeName: 'areaStacked', kind: 'areaStacked' },
    { label: '100% Stacked Area', typeName: 'areaStacked100', kind: 'areaStacked' },
  ],
  'X Y(Scatter)': [
    { label: 'Scatter', typeName: 'xyScatter', kind: 'scatter' },
    { label: 'Scatter with Straight Lines', typeName: 'xyScatterLines', kind: 'scatterLines' },
    { label: 'Scatter with Smooth Lines', typeName: 'xyScatterSmooth', kind: 'scatterLines' },
  ],
  Stock: [{ label: 'High-Low-Close', typeName: 'stockHLC', kind: 'line' }],
  Radar: [
    { label: 'Radar', typeName: 'radar', kind: 'line' },
    { label: 'Filled Radar', typeName: 'radarFilled', kind: 'area' },
  ],
  Sunburst: [{ label: 'Sunburst', typeName: 'sunburst', kind: 'doughnut' }],
  TreeMap: [{ label: 'TreeMap', typeName: 'treemap', kind: 'column' }],
  Funnel: [{ label: 'Funnel', typeName: 'funnel', kind: 'bar' }],
  Waterfall: [{ label: 'Waterfall', typeName: 'waterfall', kind: 'columnStacked' }],
  Combo: [
    { label: 'Clustered Column - Line', kind: 'comboColumnLine', plan: { first: 'columnClustered', second: 'line', axisGroup: 0 } },
    { label: 'Clustered Column - Line On Secondary Axis', kind: 'comboColumnLineAxis', plan: { first: 'columnClustered', second: 'lineMarkers', axisGroup: 1 } },
    { label: 'Stacked Area - Clustered Column', kind: 'comboAreaColumn', plan: { first: 'areaStacked', second: 'columnClustered', axisGroup: 0 } },
    { label: 'Custom Combination', kind: 'comboCustom', custom: true },
  ],
};

/** The per-series chart-type options of the Custom Combination editor (TASK 109
 *  re-measured on the trial insert dialog: the trial's flyout groups the whole
 *  Column/Bar/Line(+markers)/Area/Scatter family, so the list covers every value a
 *  preset can seed — e.g. "Line with Markers" for the secondary-axis preset.) */
export const SERIES_CHART_TYPES: { label: string; typeName: string }[] = [
  { label: 'Clustered Column', typeName: 'columnClustered' },
  { label: 'Stacked Column', typeName: 'columnStacked' },
  { label: '100% Stacked Column', typeName: 'columnStacked100' },
  { label: 'Clustered Bar', typeName: 'barClustered' },
  { label: 'Stacked Bar', typeName: 'barStacked' },
  { label: '100% Stacked Bar', typeName: 'barStacked100' },
  { label: 'Line', typeName: 'line' },
  { label: 'Stacked Line', typeName: 'lineStacked' },
  { label: '100% Stacked Line', typeName: 'lineStacked100' },
  { label: 'Line with Markers', typeName: 'lineMarkers' },
  { label: 'Stacked Line with Markers', typeName: 'lineMarkersStacked' },
  { label: '100% Stacked Line with Markers', typeName: 'lineMarkersStacked100' },
  { label: 'Area', typeName: 'area' },
  { label: 'Stacked Area', typeName: 'areaStacked' },
  { label: '100% Stacked Area', typeName: 'areaStacked100' },
  { label: 'Scatter', typeName: 'xyScatter' },
  { label: 'Scatter with Straight Lines', typeName: 'xyScatterLines' },
  { label: 'Scatter with Smooth Lines', typeName: 'xyScatterSmooth' },
];

/** One series row of the Custom Combination editor. */
export interface ChartSeriesPlan {
  name: string;
  xValues?: string;
  yValues?: string;
  chartType: number;
  axisGroup: number;
}

/** TASK 109: the trial's insert-dialog Combo behaviour — every preset tile seeds the
 *  per-series plan table (first two series in the preset's first group, the rest in the
 *  second), the last clicked preset is kept when the user moves to "Custom Combination",
 *  and dropdown/checkbox edits win over the seed. Shared between the dialog body (display)
 *  and the command layer (commit) so both compute the same plan. */
export interface ComboPlanSeed { first: string; second: string; axisGroup: number }

export function comboSeriesRows(
  category: string, tileIndex: number, series: ChartSeriesPlan[], data: Record<string, unknown>,
  typeValue: (typeName: string) => number,
): ChartSeriesPlan[] {
  if (category !== 'Combo') return series;
  const tiles = CHART_TYPE_TILES.Combo ?? [];
  const seed = (data.comboBase as ComboPlanSeed | undefined) ?? tiles[tileIndex]?.plan;
  const types = (data.seriesType ?? {}) as Record<string, unknown>;
  const axes = (data.seriesAxis ?? {}) as Record<string, unknown>;
  return series.map((row, index) => {
    let chartType = row.chartType;
    let axisGroup = row.axisGroup;
    if (seed) {
      chartType = index < 2 ? typeValue(seed.first) : typeValue(seed.second);
      axisGroup = index < 2 ? 0 : seed.axisGroup;
    }
    const typeOverride = types[index];
    if (typeof typeOverride === 'string') chartType = typeValue(typeOverride);
    const axisOverride = axes[index];
    if (typeof axisOverride === 'number') axisGroup = axisOverride;
    return { ...row, chartType, axisGroup };
  });
}

/* ------------------------------------------------------------- tile art --- */

/** The 46 x 34 preview of a tile — our own paths, sized to the measured box.
 *  `sm` scales the same geometry down for the TASK 109 insert-dialog category icons. */
export function ChartTileArt({ kind, sm }: { kind: ChartTileKind; sm?: boolean }): React.ReactElement {
  const stroke = '#7f7f7f';
  const blue = '#4f81bd';
  const orange = '#f08b3a';
  const common = { width: sm ? 30 : 46, height: sm ? 22 : 34, viewBox: '0 0 46 34' };
  switch (kind) {
    case 'column': return (
      <svg {...common} aria-hidden="true">
        <rect x="6" y="14" width="7" height="14" fill={blue} /><rect x="16" y="9" width="7" height="19" fill="#f2f2f2" stroke={stroke} />
        <rect x="26" y="17" width="7" height="11" fill={blue} /><rect x="36" y="6" width="7" height="22" fill="#f2f2f2" stroke={stroke} />
      </svg>
    );
    case 'columnStacked': return (
      <svg {...common} aria-hidden="true">
        <rect x="7" y="16" width="8" height="12" fill={blue} /><rect x="7" y="9" width="8" height="7" fill="#f2f2f2" stroke={stroke} />
        <rect x="20" y="18" width="8" height="10" fill={blue} /><rect x="20" y="12" width="8" height="6" fill="#f2f2f2" stroke={stroke} />
        <rect x="33" y="14" width="8" height="14" fill={blue} /><rect x="33" y="7" width="8" height="7" fill="#f2f2f2" stroke={stroke} />
      </svg>
    );
    case 'bar': return (
      <svg {...common} aria-hidden="true">
        <rect x="6" y="6" width="20" height="6" fill={blue} /><rect x="6" y="14" width="30" height="6" fill="#f2f2f2" stroke={stroke} />
        <rect x="6" y="22" width="14" height="6" fill={blue} />
      </svg>
    );
    case 'line': return (
      <svg {...common} aria-hidden="true">
        <polyline points="4,26 14,14 24,20 34,8 42,16" fill="none" stroke={blue} />
        <polyline points="4,28 14,24 24,26 34,18 42,22" fill="none" stroke={stroke} />
      </svg>
    );
    case 'lineStacked': return (
      <svg {...common} aria-hidden="true">
        <polyline points="4,26 14,18 24,22 34,12 42,16" fill="none" stroke={blue} />
        <polyline points="4,20 14,10 24,14 34,6 42,9" fill="none" stroke={orange} />
      </svg>
    );
    case 'area': return (
      <svg {...common} aria-hidden="true">
        <polygon points="4,30 4,18 16,12 28,18 42,10 42,30" fill={blue} opacity="0.75" />
      </svg>
    );
    case 'areaStacked': return (
      <svg {...common} aria-hidden="true">
        <polygon points="4,30 4,22 16,17 28,21 42,15 42,30" fill={blue} opacity="0.75" />
        <polygon points="4,17 16,11 28,15 42,8 42,15 28,21 16,17 4,22" fill="#f2f2f2" stroke={stroke} />
      </svg>
    );
    case 'pie': return (
      <svg {...common} aria-hidden="true">
        <circle cx="23" cy="17" r="12" fill={blue} />
        <path d="M23,17 L23,5 A12,12 0 0,1 34,12 Z" fill="#f2f2f2" stroke={stroke} />
      </svg>
    );
    case 'doughnut': return (
      <svg {...common} aria-hidden="true">
        <circle cx="23" cy="17" r="12" fill={blue} /><circle cx="23" cy="17" r="5" fill="#ffffff" />
        <path d="M23,17 L23,5 A12,12 0 0,1 34,12 L26,16 Z" fill="#f2f2f2" stroke={stroke} />
      </svg>
    );
    case 'scatter': return (
      <svg {...common} aria-hidden="true">
        {[6, 15, 23, 31, 40].map((x, i) => <circle key={x} cx={x} cy={26 - i * 4} r="2" fill={blue} />)}
      </svg>
    );
    case 'scatterLines': return (
      <svg {...common} aria-hidden="true">
        {[6, 15, 23, 31, 40].map((x, i) => <circle key={x} cx={x} cy={26 - i * 4} r="2" fill={blue} />)}
        <polyline points="6,26 15,22 23,18 31,14 40,10" fill="none" stroke={stroke} />
      </svg>
    );
    case 'comboColumnLine': case 'comboColumnLineAxis': case 'comboAreaColumn': case 'comboCustom': {
      const combo = kind === 'comboColumnLineAxis';
      const area = kind === 'comboAreaColumn';
      return (
        <svg {...common} aria-hidden="true">
          {area
            ? <polygon points="6,30 6,20 16,14 28,19 40,12 40,30" fill={blue} opacity="0.6" />
            : <>
              <rect x="6" y="16" width="7" height="14" fill={blue} /><rect x="17" y="10" width="7" height="20" fill="#f2f2f2" stroke={stroke} />
              <rect x="28" y="19" width="7" height="11" fill={blue} />
            </>}
          <polyline points="6,14 18,8 30,13 40,5" fill="none" stroke={orange} />
          {combo && <line x1="43" y1="4" x2="43" y2="30" stroke={stroke} strokeDasharray="2 2" />}
          {kind === 'comboCustom' && <path d="M34,30 l7,-7 4,4 -7,7 z" fill="#6f6f6f" />}
        </svg>
      );
    }
    case 'radar': return (
      <svg {...common} aria-hidden="true">
        <polygon points="23,4 38,14 33,30 13,30 8,14" fill="none" stroke={stroke} />
        <polygon points="23,10 32,16 29,25 17,25 14,16" fill={blue} opacity="0.55" stroke={blue} />
        <line x1="23" y1="17" x2="23" y2="4" stroke={stroke} /><line x1="23" y1="17" x2="38" y2="14" stroke={stroke} />
        <line x1="23" y1="17" x2="33" y2="30" stroke={stroke} /><line x1="23" y1="17" x2="13" y2="30" stroke={stroke} />
        <line x1="23" y1="17" x2="8" y2="14" stroke={stroke} />
      </svg>
    );
    case 'treemap': return (
      <svg {...common} aria-hidden="true">
        <rect x="6" y="6" width="18" height="22" fill={blue} /><rect x="26" y="6" width="14" height="10" fill="#f2f2f2" stroke={stroke} />
        <rect x="26" y="18" width="8" height="10" fill={blue} opacity="0.55" /><rect x="36" y="18" width="4" height="10" fill="#f2f2f2" stroke={stroke} />
      </svg>
    );
    default: return <svg {...common} aria-hidden="true" />;
  }
}

/** The icon glyph each category row of the TASK 109 insert dialog shows (trial list order). */
export const CHART_CATEGORY_ICONS: Record<string, ChartTileKind> = {
  Column: 'column', Line: 'line', Pie: 'pie', Bar: 'bar', Area: 'area', 'X Y(Scatter)': 'scatter',
  Stock: 'lineStacked', Radar: 'radar', Sunburst: 'doughnut', TreeMap: 'treemap', Funnel: 'bar',
  Waterfall: 'columnStacked', Combo: 'comboColumnLine',
};

/* TASK 152 (`.probe/t152/dom.json`, the trial's Insert Chart DOM): every category row carries
 * `chart-category-<slug>` and its tile menu is labelled `<slug>ChartType`; the tile icons carry
 * `<label-slug>-icon` ("clustered-column-icon", "stacked100-column-icon", …). Slugs are ours —
 * the classes only name the glyph box, the art inside is our own drawing. */
export const CHART_CATEGORY_ICON_SLUG: Record<string, string> = {
  Column: 'column', Line: 'line', Pie: 'pie', Bar: 'bar', Area: 'area', 'X Y(Scatter)': 'scatter',
  Stock: 'stock', Radar: 'radar', Sunburst: 'sunburst', TreeMap: 'treemap', Funnel: 'funnel',
  Waterfall: 'waterfall', Combo: 'combo',
};
const chartTileIconSlug = (label: string): string =>
  label.toLowerCase().replace(/^100% stacked /, 'stacked100 ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/* ----------------------------------------------------------------- body --- */

interface Props { designer: Designer; data: Record<string, unknown>; update: (path: string | undefined, value: unknown) => void }

/** The body: category list, tiles, caption and the Custom Combination editor. */
export function ChangeChartTypeBody({ designer, data, update }: Props): React.ReactElement {
  void designer;
  const category = String(data.category ?? 'Column');
  const tiles = CHART_TYPE_TILES[category] ?? [];
  const tileIndex = Math.min(tiles.length - 1, Math.max(0, Number(data.tile ?? 0)));
  const tile = tiles[tileIndex];
  const series = (data.series ?? []) as ChartSeriesPlan[];
  const typeNameOf = (value: number): string => {
    const enums: Record<string, number> = designer.gc?.Spread?.Sheets?.Charts ? chartsNamespace(designer.gc).ChartType : {};
    return SERIES_CHART_TYPES.find((item) => Number(enums[item.typeName]) === value)?.typeName ?? SERIES_CHART_TYPES[0].typeName;
  };
  return (
    <div className="gc-chart-type-dialog">
      <div className="gc-chart-type-categories gc-insert-chart-categories" role="listbox" aria-label={T('chartCategory', 'Chart category')}>
        {CHART_TYPE_CATEGORIES.map((name) => (
          <div key={name} role="option" aria-selected={name === category}
            className={`gc-chart-type-category gc-insert-chart-category${name === category ? ' selected' : ''}`}
            onClick={() => update('category', name)}>
            <span className="gc-insert-chart-category-icon"><ChartTileArt kind={CHART_CATEGORY_ICONS[name] ?? 'column'} sm /></span>
            <span>{name}</span>
          </div>
        ))}
      </div>
      <div className="gc-chart-type-right">
        <div className="gc-chart-type-tiles">
          {tiles.map((item, index) => (
            <button key={item.label} type="button" title={T(uiKey(item.label), item.label)}
              className={`gc-chart-type-tile${index === tileIndex ? ' selected' : ''}`}
              onClick={() => {
                update('tile', index);
                /* Trial: a Combo preset seeds the series table (see comboSeriesRows). */
                if (category === 'Combo' && item.plan) update('comboBase', item.plan);
              }}>
              <ChartTileArt kind={item.kind} />
            </button>
          ))}
        </div>
        <div className="gc-chart-type-caption">{tile ? T(uiKey(tile.label), tile.label) : ''}</div>
        <div className="gc-chart-type-separator" />
        {tile?.custom && (
          <SeriesPlanTable designer={designer} series={series} update={update} typeNameOf={typeNameOf} />
        )}
      </div>
    </div>
  );
}

/** The Custom Combination series editor, shared by the Change Chart Type dialog and the
 *  TASK 109 Insert Chart dialog (trial caption + one row per series). */
function SeriesPlanTable({ designer, series, update, typeNameOf }: {
  designer: Designer; series: ChartSeriesPlan[]; update: (path: string | undefined, value: unknown) => void; typeNameOf: (value: number) => string;
}): React.ReactElement {
  void designer;
  return (
    <div className="gc-chart-type-custom">
      <div className="gc-chart-type-custom-title">{T('chooseTheChartTypeAndAxisForYourDataSeries', 'Choose the chart type and axis for your data series:')}</div>
      <div className="gc-chart-type-series" role="table" aria-label={T('dataSeries', 'Data series')}>
        <div className="gc-chart-type-series-row gc-chart-type-series-head" role="row">
          <span role="columnheader">{T('seriesName', 'Series Name')}</span><span role="columnheader">{T('chartType', 'Chart Type')}</span><span role="columnheader">{T('secondaryAxis', 'Secondary Axis')}</span>
        </div>
        {series.map((row, index) => (
          <div className="gc-chart-type-series-row" role="row" key={index}>
            <span role="cell" className="gc-chart-type-series-name">{displayName(designer, row.name)}</span>
            <span role="cell">
              <CustomSelect className="gc-dialog-select" ariaLabel={`Chart type for ${row.name}`}
                value={typeNameOf(row.chartType)}
                options={SERIES_CHART_TYPES.map((option) => ({ text: T(uiKey(option.label), option.label), value: option.typeName }))} onChange={(next) => update(`seriesType.${index}`, String(next))} />
            </span>
            <span role="cell" className="gc-chart-type-series-axis">
              <input type="checkbox" aria-label={`Secondary axis for ${row.name}`} checked={row.axisGroup === 1}
                onChange={(event) => update(`seriesAxis.${index}`, event.target.checked ? 1 : 0)} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------- insert-dialog previews --- */

/** TASK 109: the trial's series table shows the referenced cell's LABEL text (`North`,
 *  `South`, …), not the raw reference. Resolve `Sheet!$A$2` / `$A$2` through the public
 *  getValue API; unresolvable refs keep their raw form. */
function displayName(designer: Designer, ref: string): string {
  const match = /^(?:([^!]+)!)?\$([A-Za-z]+)\$(\d+)$/.exec(ref);
  if (!match) return ref;
  const sheet = match[1]
    ? designer.getWorkbook()?.getSheetFromName?.(match[1])
    : designer.getWorkbook()?.getActiveSheet?.();
  if (!sheet) return ref;
  let col = 0;
  for (const ch of match[2].toUpperCase()) col = col * 26 + (ch.charCodeAt(0) - 64);
  const value = sheet.getValue(Math.max(0, Number(match[3]) - 1), Math.max(0, col - 1));
  return value === null || value === undefined || value === '' ? ref : String(value);
}

/** The body of the TASK 109 Insert Chart dialog: icon category list, tile row, caption,
 *  the two live preview boxes and (Combo) the Custom Combination editor. */
/** TASK 146 (table-chart/insertChart): the trial renders the two preview charts on a canvas —
 * fixed DEMO series (blue/orange/grey, 4 categories), "Chart Title" + "Series1..3" lettering drawn
 * as pixels. Same here (our own drawing code, no bitmaps): the labels are canvas text so the DOM
 * stays label-free, exactly like the trial. */
const CHART_PREVIEW_DEMO: number[][] = [[100, 60, 80, 70], [80, 90, 60, 40], [40, 30, 20, 95]];
function ChartPreviewCanvas({ kind }: { kind: ChartTileKind }): React.ReactElement {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx2d = canvas?.getContext('2d');
    if (!ctx2d) return;
    const w = 190, h = 114;
    const plot = { x: 29, y: 20, width: 148, height: 66 };
    const bottom = plot.y + plot.height;
    const axis = '#7f7f7f';
    ctx2d.clearRect(0, 0, w, h);
    ctx2d.fillStyle = axis;
    ctx2d.font = '9px "Segoe UI", Arial, sans-serif';
    ctx2d.textAlign = 'center';
    ctx2d.fillText('Chart Title', w / 2, 14);
    const max = 100;
    ctx2d.textAlign = 'right';
    ctx2d.font = '7px "Segoe UI", Arial, sans-serif';
    [1, 2 / 3, 1 / 3, 0].forEach((f, index) => ctx2d.fillText(String(Math.round(max * f)), plot.x - 4, plot.y + (plot.height * index) / 3 + 3));
    ctx2d.strokeStyle = '#d7d7d7';
    for (let i = 0; i < 3; i++) { ctx2d.beginPath(); ctx2d.moveTo(plot.x, plot.y + (plot.height * i) / 3); ctx2d.lineTo(plot.x + plot.width, plot.y + (plot.height * i) / 3); ctx2d.stroke(); }
    ctx2d.strokeStyle = axis;
    ctx2d.beginPath(); ctx2d.moveTo(plot.x, plot.y); ctx2d.lineTo(plot.x, bottom); ctx2d.lineTo(plot.x + plot.width, bottom); ctx2d.stroke();
    const round = kind === 'pie' || kind === 'doughnut';
    if (round) {
      ctx2d.fillStyle = '#4f81bd';
      ctx2d.beginPath(); ctx2d.arc(plot.x + plot.width / 2, plot.y + plot.height / 2, 30, 0, Math.PI * 2); ctx2d.fill();
      ctx2d.fillStyle = '#f2f2f2'; ctx2d.strokeStyle = axis;
      ctx2d.beginPath(); ctx2d.moveTo(plot.x + plot.width / 2, plot.y + plot.height / 2); ctx2d.lineTo(plot.x + plot.width / 2, plot.y + plot.height / 2 - 30); ctx2d.arc(plot.x + plot.width / 2, plot.y + plot.height / 2, 30, -Math.PI / 2, -Math.PI / 6); ctx2d.closePath(); ctx2d.fill(); ctx2d.stroke();
      if (kind === 'doughnut') { ctx2d.fillStyle = '#fff'; ctx2d.beginPath(); ctx2d.arc(plot.x + plot.width / 2, plot.y + plot.height / 2, 13, 0, Math.PI * 2); ctx2d.fill(); }
    } else {
      const n = CHART_PREVIEW_DEMO[0].length;
      const slot = plot.width / n;
      const seriesColors = ['#4f81bd', '#f08b3a', '#a6a6a6'];
      const bar = Math.min(15, Math.max(6, Math.floor(slot * 0.28)));
      CHART_PREVIEW_DEMO.forEach((series, s) => {
        ctx2d.fillStyle = seriesColors[s % seriesColors.length];
        series.forEach((value, index) => {
          const barH = Math.max(2, Math.round((value / max) * plot.height));
          const x = Math.round(plot.x + slot * index + slot / 2 - (bar * 1.5) / 2 + bar * s);
          ctx2d.fillRect(x, bottom - barH, bar, barH);
        });
      });
      ctx2d.fillStyle = axis; ctx2d.textAlign = 'center';
      for (let i = 0; i < n; i++) ctx2d.fillText(String(i + 1), plot.x + slot * i + slot / 2, bottom + 10);
      const legend = ['Series1', 'Series2', 'Series3'];
      ctx2d.textAlign = 'left';
      legend.forEach((name, s) => {
        const x = plot.x + 18 + s * 42;
        ctx2d.fillStyle = seriesColors[s]; ctx2d.fillRect(x, h - 10, 8, 4);
        ctx2d.fillStyle = axis; ctx2d.fillText(name, x + 10, h - 6);
      });
    }
  }, [kind]);
  return <canvas ref={ref} className="gc-insert-chart-preview-canvas" width={190} height={114} aria-hidden="true" />;
}

export function InsertChartBody({ designer, data, update }: Props): React.ReactElement {
  const category = String(data.category ?? 'Column');
  const tiles = CHART_TYPE_TILES[category] ?? [];
  const tileIndex = Math.min(tiles.length - 1, Math.max(0, Number(data.tile ?? 0)));
  const tile = tiles[tileIndex];
  const series = (data.series ?? []) as ChartSeriesPlan[];
  const enums: Record<string, number> = designer.gc?.Spread?.Sheets?.Charts ? chartsNamespace(designer.gc).ChartType : {};
  const typeNameOf = (value: number): string =>
    SERIES_CHART_TYPES.find((item) => Number(enums[item.typeName]) === value)?.typeName ?? SERIES_CHART_TYPES[0].typeName;
  const comboRows = category === 'Combo'
    ? comboSeriesRows(category, tileIndex, series, data, (name) => Number(enums[name] ?? 12))
    : series;
  return (
    /* TASK 152 (`.probe/t152/dom.json` + `batt-official-*` dumps): the trial builds this dialog
     * from its list-control widgets — a vertical `role=menu` (aria-label "category") of
     * 150x28 `role=menuitemradio` rows (18x18 icon + 24px text line, 30px pitch) for the
     * categories, a horizontal menu of 61x54 tiles (50x50 icon, aria-label = the type name)
     * above a 1px rule with the 14px caption under it, and a `role=radiogroup` of two 202x126
     * preview boxes (190x114 icon) — every one of them a real Tab stop. Ours had plain
     * role=option rows, button-less tiles and 195x125 previews at the wrong offsets. */
    <div className="gc-chart-type-dialog gc-insert-chart-dialog gc-chart-container gc-designer-component-container">
      <div className="gc-column-set gc-insert-chart-cols">
        <div className="gc-flex-component gc-insert-chart-col-left">
          <div className="gc-container">
            <div className="gc-designer-list-control gc-list-control-allSelection">
              <div className="gc-list-control-container gc-list-alignment-vertical" role="menu" aria-label="category">
                {CHART_TYPE_CATEGORIES.map((name) => (
                  <div key={name} role="menuitemradio" tabIndex={0} aria-checked={name === category} aria-label={name}
                    className={`gc-list-control-item gc-chart-type-category gc-insert-chart-category${name === category ? ' gc-list-control-selected-item selected' : ''}`}
                    onClick={() => update('category', name)}
                    onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); update('category', name); } }}>
                    <div className={`chart-category-${CHART_CATEGORY_ICON_SLUG[name] ?? 'column'} gc-list-control-item-icon gc-insert-chart-category-icon`}>
                      <ChartTileArt kind={CHART_CATEGORY_ICONS[name] ?? 'column'} sm />
                    </div>
                    <div className="gc-list-control-item-text">{name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="gc-flex-component gc-vertical-left-line gc-insert-chart-col-right">
          <div className="gc-container gc-insert-chart-tiles-box">
            <div className="gc-container">
              <div className="gc-container gc-horizontal-bottom-line">
                <div className="gc-designer-list-control gc-list-control-allSelection">
                  <div className="gc-list-control-container gc-list-alignment-horizontal" role="menu" aria-label={`${CHART_CATEGORY_ICON_SLUG[category] ?? 'column'}ChartType`}>
                    {tiles.map((item, index) => (
                      <div key={item.label} role="menuitemradio" tabIndex={0} aria-checked={index === tileIndex}
                        aria-label={T(uiKey(item.label), item.label)} title={T(uiKey(item.label), item.label)}
                        className={`gc-list-control-item gc-chart-type-tile${index === tileIndex ? ' gc-list-control-selected-item selected' : ''}`}
                        onClick={() => {
                          update('tile', index);
                          /* Trial: a Combo preset seeds the series table (see comboSeriesRows). */
                          if (category === 'Combo' && item.plan) update('comboBase', item.plan);
                        }}
                        onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); update('tile', index); if (category === 'Combo' && item.plan) update('comboBase', item.plan); } }}>
                        <div className={`${chartTileIconSlug(item.label)}-icon gc-list-control-item-icon`}>
                          <ChartTileArt kind={item.kind} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="gc-container"><div className="gc-chart-type-caption">{tile ? T(uiKey(tile.label), tile.label) : ''}</div></div>
            </div>
          </div>
          <div className="gc-container gc-insert-chart-previews-box">
            <div className="preview_container">
              {/* TASK 146 (table-chart/insertChart controls): the trial paints its type tiles on the canvas
               * (no accessibility controls for the tiles); the two preview boxes are the only extra
               * controls — role=radio named by the selected public ChartType member. Our tiles are plain
               * divs (still clickable), the preview boxes reproduce the trial's radios. */}
              <div className="select-chart-type-description" />
              <div className="preview_images" role="radiogroup">
                {tile && (
                  <div className="select-chart-type-preview-item gc-insert-chart-preview chart-selected" role="radio" tabIndex={0} aria-checked="true" aria-label={tile.typeName}>
                    <span className="chart-type-preview-icon"><ChartPreviewCanvas kind={tile.kind} /></span>
                  </div>
                )}
                {tiles[tileIndex + 1] && (
                  <div className="select-chart-type-preview-item gc-insert-chart-preview" role="radio" tabIndex={0} aria-checked="false" aria-label={tile.typeName}>
                    <span className="chart-type-preview-icon"><ChartPreviewCanvas kind={tiles[tileIndex + 1].kind} /></span>
                  </div>
                )}
              </div>
            </div>
          </div>
          {category === 'Combo' && <SeriesPlanTable designer={designer} series={comboRows} update={update} typeNameOf={typeNameOf} />}
        </div>
      </div>
    </div>
  );
}
