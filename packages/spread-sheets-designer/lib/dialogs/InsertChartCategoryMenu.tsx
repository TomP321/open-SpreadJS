import type { FC } from 'react';
import { CHART_TYPE_CATEGORIES } from './chart-type-catalog.ts';
import {
  CHART_CATEGORY_ICON_SLUG,
  CHART_CATEGORY_ICONS,
} from './chart-category-icons.ts';
import { ChartTileArt } from './ChartTileArt.tsx';
import type { ChartTypeDialogProps } from './chart-type-dialog-props.ts';

interface InsertChartCategoryMenuProps {
  category: string;
  update: ChartTypeDialogProps['update'];
}

export const InsertChartCategoryMenu: FC<InsertChartCategoryMenuProps> = ({
  category,
  update,
}) => (
  <div className="gc-flex-component gc-insert-chart-col-left">
    <div className="gc-container">
      <div className="gc-designer-list-control gc-list-control-allSelection">
        <div
          className="gc-list-control-container gc-list-alignment-vertical"
          role="menu"
          aria-label="category"
        >
          {CHART_TYPE_CATEGORIES.map((name) => (
            <div
              key={name}
              role="menuitemradio"
              tabIndex={0}
              aria-checked={name === category}
              aria-label={name}
              className={`gc-list-control-item gc-chart-type-category gc-insert-chart-category${name === category ? ' gc-list-control-selected-item selected' : ''}`}
              onClick={() => update('category', name)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  update('category', name);
                }
              }}
            >
              <div
                className={`chart-category-${CHART_CATEGORY_ICON_SLUG[name] ?? 'column'} gc-list-control-item-icon gc-insert-chart-category-icon`}
              >
                <ChartTileArt
                  kind={CHART_CATEGORY_ICONS[name] ?? 'column'}
                  sm
                />
              </div>
              <div className="gc-list-control-item-text">{name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);
