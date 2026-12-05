import { type FC, useMemo } from 'react';
import type { BodyProps } from './data-dialog-props.ts';
import { type Bounds, columnLabels } from '../data-engine.ts';
import { theme, Flex, Typography, Button } from 'antd';
import { T } from './t.ts';
import { selectAllIcon, unselectAllIcon } from './data-dialog-artwork.tsx';
import { TemplateCheckbox } from './TemplateCheckbox.tsx';
import { columnLabelDisplay } from './sort-dialog-labels.ts';

export const RemoveDuplicatesBody: FC<BodyProps> = ({
  designer,
  data,
  update,
}) => {
  const sheet = designer.getWorkbook().getActiveSheet();
  // DialogData stores the Bounds seeded by the selection builder under a dynamic key.
  const region = data.region as Bounds;
  const hasHeaders = data.hasHeaders === true;
  const labels = useMemo(
    () => columnLabels(sheet, region, hasHeaders),
    [sheet, region, hasHeaders],
  );
  // The dialog builder and checkbox updates maintain this array in DialogData.
  const checked = data.checked as boolean[];
  const setAll = (value: boolean): void =>
    update(
      'checked',
      labels.map(() => value),
    );
  const toggle = (index: number): void =>
    update(
      'checked',
      checked.map((value, position) => (position === index ? !value : value)),
    );
  const { token } = theme.useToken();
  return (
    <Flex
      vertical
      gap="small"
      className="gc-remove-duplicates"
      data-testid="remove-duplicates-dialog"
    >
      <Typography.Text className="gc-rd-note">
        {T(
          'toDeleteDuplicateValuesSelectOneOrMoreColumnsThatContainDuplicates',
          'To delete duplicate values, select one or more columns that contain duplicates.',
        )}
      </Typography.Text>
      <Flex className="gc-rd-buttons" align="center" wrap gap="small">
        {/* TASK 152 (kbd removeDuplicates walk): the trial's Select All / Unselect All here ARE Tab
         * stops (walk: Select All → Unselect All → rows) — unlike the Sort toolbar (148, -1). */}
        <Button
          size="small"
          data-dialog-default-enter
          icon={selectAllIcon}
          onClick={() => setAll(true)}
        >
          {T('selectAll', 'Select All')}
        </Button>
        <Button
          size="small"
          data-dialog-default-enter
          icon={unselectAllIcon}
          onClick={() => setAll(false)}
        >
          {T('unselectAll', 'Unselect All')}
        </Button>
        {/* TASK 148 (real-event DOM probe on the trial): both "My data has headers" and the column
         * rows use the shared `div[role=checkbox]` 16x19 box (tabIndex -1) with the label OUTSIDE
         * the role element, rows on a 20px pitch — battery keys `checkbox:ColumnA` on both sides.
         * TASK 152 (kbd walk): the trial's rows are Tab stops — tabStop puts tabindex=0 on the
         * wrapper (the trial's `div.gc-check-box-container[tabindex=0]`), the box keeps -1. */}
        <TemplateCheckbox
          className="gc-rd-header-check"
          label={T('myDataHasHeaders', 'My data has headers')}
          checked={hasHeaders}
          onChange={(value) => update('hasHeaders', value)}
        />
      </Flex>
      <Typography.Text>{T('columns', 'Columns')}</Typography.Text>
      <Flex
        vertical
        gap={token.marginXXS}
        className="gc-rd-list"
        style={{
          maxHeight: token.controlHeight * 5,
          overflowY: 'auto',
          padding: token.paddingSM,
          border: `${token.lineWidth}px solid ${token.colorBorder}`,
          borderRadius: token.borderRadius,
        }}
      >
        {labels.map((label, index) => (
          <TemplateCheckbox
            key={index}
            className="gc-rd-item"
            label={columnLabelDisplay(designer, label, 'columnLabelsCompact')}
            checked={!!checked[index]}
            onChange={() => toggle(index)}
          />
        ))}
      </Flex>
    </Flex>
  );
};
