import { selectDataActions } from './select-data-actions.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type {
  SelectDataSeriesDraft,
  SelectDataBodyProps,
} from './select-data-types.ts';
import { refText } from './select-data-references.ts';
import { T } from './t.ts';
import type { FC } from 'react';
import { theme, Flex, Input, Button, Typography } from 'antd';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';
import {
  PlusIcon,
  EditIcon,
  RemoveIcon,
  CaretIcon,
} from './select-data-icons.tsx';
import { ChartDataList } from './ChartDataList.tsx';

/** The list item labels the trial paints: series names and category texts. */
function seriesLabel(designer: Designer, item: SelectDataSeriesDraft): string {
  return item.name
    ? refText(designer, item.name)
    : T('blankSeries', '(blank series)');
}

export const SelectDataBody: FC<SelectDataBodyProps> = ({
  designer,
  data,
  update,
}) => {
  const { token } = theme.useToken();
  const {
    series,
    select,
    move,
    editSeries,
    editCategories,
    hiddenAndEmpty,
    switchOrientation,
    pickRange,
  } = selectDataActions({ designer, data, update });
  return (
    <Flex
      vertical
      gap="middle"
      className="sd-select-data"
      style={{ minWidth: 0 }}
    >
      <Flex wrap align="center" gap="small" className="sd-select-data-range">
        <label
          htmlFor="sd-select-data-range-input"
          style={{ color: token.colorText, overflowWrap: 'anywhere' }}
        >
          {T('chartDataRange', 'Chart data range:')}
        </label>
        <Input
          size="small"
          id="sd-select-data-range-input"
          className="gc-template-input"
          style={{ flex: `1 1 ${token.controlHeight * 6}px`, minWidth: 0 }}
          value={data.range}
          onChange={(event) => update('range', event.target.value)}
        />
        <RangePickerTrigger
          aria-label={T('chartDataRange', 'Chart data range:')}
          onClick={pickRange}
        />
      </Flex>
      <Flex justify="center" className="sd-select-data-switch">
        <Button
          size="small"
          className="sd-switch-row-column"
          onClick={switchOrientation}
          style={{ height: 'auto', whiteSpace: 'normal', maxWidth: '100%' }}
        >
          <svg width="1em" height="1em" viewBox="0 0 32 32" aria-hidden="true">
            <rect
              x="3"
              y="4"
              width="26"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M3 12H29M3 20H29M11 4V28M21 4V28"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <rect
              x="11"
              y="12"
              width="10"
              height="8"
              fill={token.colorPrimary}
            />
          </svg>
          <span>{T('switchRowColumn', 'Switch Row/Column')}</span>
        </Button>
      </Flex>
      <Flex
        wrap
        gap="middle"
        className="sd-select-data-panels"
        style={{ minWidth: 0 }}
      >
        <Flex
          vertical
          gap="small"
          className="sd-select-data-panel"
          style={{ flex: `1 1 ${token.controlHeight * 9}px`, minWidth: 0 }}
        >
          <Typography.Text strong className="sd-select-data-panel-title">
            {T('legendEntries', 'Legend Entries (Series)')}
          </Typography.Text>
          <Flex wrap gap="small" className="sd-select-data-toolbar">
            <Button size="small" onClick={() => editSeries(null)}>
              <PlusIcon /> {T('add', 'Add')}
            </Button>
            <Button
              size="small"
              onClick={() => editSeries(Number(data.selected))}
            >
              <EditIcon /> {T('editLabel', 'Edit')}
            </Button>
            <Button
              size="small"
              onClick={() => {
                const index = Number(data.selected ?? 0);
                if (index >= series.length) return;
                update(
                  'series',
                  series.filter((_, i) => i !== index),
                );
                update('selected', Math.max(0, index - 1));
              }}
            >
              <RemoveIcon /> {T('remove', 'Remove')}
            </Button>
            <Button
              size="small"
              className="sd-move"
              aria-label={T('moveUp', 'Move Up')}
              onClick={() => move(-1)}
            >
              <CaretIcon up />
            </Button>
            <Button
              size="small"
              className="sd-move"
              aria-label={T('moveDown', 'Move Down')}
              onClick={() => move(1)}
            >
              <CaretIcon up={false} />
            </Button>
          </Flex>
          <ChartDataList
            label={T('legendEntries', 'Legend Entries (Series)')}
            items={series.map((item, index) => ({
              key: `${item.name}-${index}`,
              text: seriesLabel(designer, item),
            }))}
            selected={Number(data.selected)}
            onSelect={select}
          />
        </Flex>
        <Flex
          vertical
          gap="small"
          className="sd-select-data-panel"
          style={{ flex: `1 1 ${token.controlHeight * 9}px`, minWidth: 0 }}
        >
          <Typography.Text strong className="sd-select-data-panel-title">
            {T('categoryAxisLabels', 'Horizontal (Category) Axis Labels')}
          </Typography.Text>
          <Flex wrap gap="small" className="sd-select-data-toolbar">
            <Button size="small" onClick={editCategories}>
              <EditIcon /> {T('editLabel', 'Edit')}
            </Button>
          </Flex>
          <ChartDataList
            label={T('categoryAxisLabels', 'Horizontal (Category) Axis Labels')}
            items={(data.categories ?? []).map((item, index) => ({
              key: `${item}-${index}`,
              text: item,
            }))}
          />
        </Flex>
      </Flex>
      <Flex wrap>
        <Button
          size="small"
          className="sd-hidden-empty"
          onClick={hiddenAndEmpty}
        >
          {T('hiddenAndEmptyCells', 'Hidden and Empty Cells')}
        </Button>
      </Flex>
    </Flex>
  );
};
