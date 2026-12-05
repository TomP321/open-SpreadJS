import type { FC } from 'react';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { theme, Flex, Button } from 'antd';
import { chartsNamespace } from '../core-internals.ts';
import { ChartCategoryList } from './ChartCategoryList.tsx';
import { T } from './t.ts';
import { uiKey } from '../resolve.ts';
import { SeriesPlanTable } from './SeriesPlanTable.tsx';
import type { ChartTypeDialogProps } from './chart-type-dialog-props.ts';
import { CHART_TYPE_TILES } from './chart-type-catalog.ts';
import {
  type ChartSeriesPlan,
  SERIES_CHART_TYPES,
} from './chart-series-plan.ts';
import { ChartTileArt } from './ChartTileArt.tsx';
import { displayName } from './chart-series-display-name.ts';

/** The body: category list, tiles, caption and the Custom Combination editor. */
export const ChangeChartTypeBody: FC<ChartTypeDialogProps> = ({
  designer,
  data,
  update,
}) => {
  const surface = useDialogSurfaceStyle();
  const { token } = theme.useToken();
  const category = String(data.category ?? 'Column');
  const tiles = CHART_TYPE_TILES[category] ?? [];
  const tileIndex = Math.min(
    tiles.length - 1,
    Math.max(0, Number(data.tile ?? 0)),
  );
  const tile = tiles[tileIndex];
  // The chart command provides the series plan as dynamic dialog data.
  const series = (data.series ?? []) as ChartSeriesPlan[];
  const typeNameOf = (value: number): string => {
    const enums: Record<string, number> = designer.gc?.Spread?.Sheets?.Charts
      ? chartsNamespace(designer.gc).ChartType
      : {};
    return (
      SERIES_CHART_TYPES.find((item) => Number(enums[item.typeName]) === value)
        ?.typeName ?? SERIES_CHART_TYPES[0].typeName
    );
  };
  return (
    <Flex wrap gap="middle" className="gc-chart-type-dialog" style={surface}>
      <ChartCategoryList
        selected={category}
        onSelect={(name) => update('category', name)}
      />
      <div className="gc-chart-type-right">
        <div className="gc-chart-type-tiles">
          {tiles.map((item, index) => (
            <Button
              key={item.label}
              title={T(uiKey(item.label), item.label)}
              type="default"
              aria-pressed={index === tileIndex}
              className="gc-change-chart-type-tile"
              style={{
                height: 'auto',
                padding: token.paddingXXS,
                borderColor:
                  index === tileIndex ? token.colorPrimary : undefined,
                background:
                  index === tileIndex ? token.controlItemBgActive : undefined,
              }}
              onClick={() => {
                update('tile', index);
                /* Trial: a Combo preset seeds the series table (see comboSeriesRows). */
                if (category === 'Combo' && item.plan)
                  update('comboBase', item.plan);
              }}
            >
              <ChartTileArt kind={item.kind} />
            </Button>
          ))}
        </div>
        <div className="gc-chart-type-caption">
          {tile ? T(uiKey(tile.label), tile.label) : ''}
        </div>
        <div className="gc-chart-type-separator" />
        {tile?.custom && (
          <SeriesPlanTable
            displayName={(name) => displayName(designer, name)}
            series={series}
            update={update}
            typeNameOf={typeNameOf}
          />
        )}
      </div>
    </Flex>
  );
};
