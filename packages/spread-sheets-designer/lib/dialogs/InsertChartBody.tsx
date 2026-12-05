import type { FC } from 'react';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { chartsNamespace } from '../core-internals.ts';
import { T } from './t.ts';
import { uiKey } from '../resolve.ts';
import { SeriesPlanTable } from './SeriesPlanTable.tsx';
import type { ChartTypeDialogProps } from './chart-type-dialog-props.ts';
import { CHART_TYPE_TILES } from './chart-type-catalog.ts';
import {
  type ChartSeriesPlan,
  SERIES_CHART_TYPES,
  comboSeriesRows,
} from './chart-series-plan.ts';
import {
  CHART_CATEGORY_ICON_SLUG,
  chartTileIconSlug,
} from './chart-category-icons.ts';
import { ChartTileArt } from './ChartTileArt.tsx';
import { InsertChartCategoryMenu } from './InsertChartCategoryMenu.tsx';
import { ChartPreviewCanvas } from './ChartPreviewCanvas.tsx';
import { displayName } from './chart-series-display-name.ts';

export const InsertChartBody: FC<ChartTypeDialogProps> = ({
  designer,
  data,
  update,
}) => {
  const surface = useDialogSurfaceStyle();
  const category = String(data.category ?? 'Column');
  const tiles = CHART_TYPE_TILES[category] ?? [];
  const tileIndex = Math.min(
    tiles.length - 1,
    Math.max(0, Number(data.tile ?? 0)),
  );
  const tile = tiles[tileIndex];
  // The chart command provides the series plan as dynamic dialog data.
  const series = (data.series ?? []) as ChartSeriesPlan[];
  const enums: Record<string, number> = designer.gc?.Spread?.Sheets?.Charts
    ? chartsNamespace(designer.gc).ChartType
    : {};
  const typeNameOf = (value: number): string =>
    SERIES_CHART_TYPES.find((item) => Number(enums[item.typeName]) === value)
      ?.typeName ?? SERIES_CHART_TYPES[0].typeName;
  const comboRows =
    category === 'Combo'
      ? comboSeriesRows(category, tileIndex, series, data, (name) =>
          Number(enums[name] ?? 12),
        )
      : series;
  return (
    <div
      className="gc-chart-type-dialog gc-insert-chart-dialog gc-chart-container gc-designer-component-container"
      style={surface}
    >
      <div className="gc-column-set gc-insert-chart-cols">
        <InsertChartCategoryMenu category={category} update={update} />
        <div className="gc-flex-component gc-vertical-left-line gc-insert-chart-col-right">
          <div className="gc-container gc-insert-chart-tiles-box">
            <div className="gc-container">
              <div className="gc-container gc-horizontal-bottom-line">
                <div className="gc-designer-list-control gc-list-control-allSelection">
                  <div
                    className="gc-list-control-container gc-list-alignment-horizontal"
                    role="menu"
                    aria-label={`${CHART_CATEGORY_ICON_SLUG[category] ?? 'column'}ChartType`}
                  >
                    {tiles.map((item, index) => (
                      <div
                        key={item.label}
                        role="menuitemradio"
                        tabIndex={0}
                        aria-checked={index === tileIndex}
                        aria-label={T(uiKey(item.label), item.label)}
                        title={T(uiKey(item.label), item.label)}
                        className={`gc-list-control-item gc-chart-type-tile${index === tileIndex ? ' gc-list-control-selected-item selected' : ''}`}
                        onClick={() => {
                          update('tile', index);
                          /* Trial: a Combo preset seeds the series table (see comboSeriesRows). */
                          if (category === 'Combo' && item.plan)
                            update('comboBase', item.plan);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === ' ' || event.key === 'Enter') {
                            event.preventDefault();
                            update('tile', index);
                            if (category === 'Combo' && item.plan)
                              update('comboBase', item.plan);
                          }
                        }}
                      >
                        <div
                          className={`${chartTileIconSlug(item.label)}-icon gc-list-control-item-icon`}
                        >
                          <ChartTileArt kind={item.kind} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="gc-container">
                <div className="gc-chart-type-caption">
                  {tile ? T(uiKey(tile.label), tile.label) : ''}
                </div>
              </div>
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
                  <div
                    className="select-chart-type-preview-item gc-insert-chart-preview chart-selected"
                    role="radio"
                    tabIndex={0}
                    aria-checked="true"
                    aria-label={tile.typeName}
                  >
                    <span className="chart-type-preview-icon">
                      <ChartPreviewCanvas kind={tile.kind} />
                    </span>
                  </div>
                )}
                {tiles[tileIndex + 1] && (
                  <div
                    className="select-chart-type-preview-item gc-insert-chart-preview"
                    role="radio"
                    tabIndex={0}
                    aria-checked="false"
                    aria-label={tile.typeName}
                  >
                    <span className="chart-type-preview-icon">
                      <ChartPreviewCanvas kind={tiles[tileIndex + 1].kind} />
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
          {category === 'Combo' && (
            <SeriesPlanTable
              displayName={(name) => displayName(designer, name)}
              series={comboRows}
              update={update}
              typeNameOf={typeNameOf}
            />
          )}
        </div>
      </div>
    </div>
  );
};
