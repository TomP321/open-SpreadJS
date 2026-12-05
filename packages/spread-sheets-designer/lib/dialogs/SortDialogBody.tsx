import { type FC, useMemo } from 'react';
import type { BodyProps } from './data-dialog-props.ts';
import { type Bounds, type SortLevel, columnLabels } from '../data-engine.ts';
import { T } from './t.ts';
import { columnLabelDisplay, sortOption } from './sort-dialog-labels.ts';
import { Flex, Button } from 'antd';
import {
  addIcon,
  removeIcon,
  copyIcon,
  upIcon,
  downIcon,
} from './data-dialog-artwork.tsx';
import { ValidationCheckbox } from './ValidationCheckbox.tsx';
import { SortLevelTable } from './SortLevelTable.tsx';
import { SortOptionsDialog } from './SortOptionsDialog.tsx';

export const SortDialogBody: FC<BodyProps> = ({ designer, data, update }) => {
  const sheet = designer.getWorkbook().getActiveSheet();
  // DialogData stores the Bounds seeded by the selection builder under a dynamic key.
  const region = data.region as Bounds;
  const hasHeaders = data.hasHeaders !== false;
  // The sort selection builder and level editors maintain SortLevel[] in DialogData.
  const levels = (data.levels ?? []) as SortLevel[];
  const selected = Number(data.selected ?? 0);
  const labels = useMemo(
    () => columnLabels(sheet, region, hasHeaders, true),
    [sheet, region, hasHeaders],
  );
  const setLevel = (index: number, patch: Partial<SortLevel>): void => {
    const next = levels.map((level, position) =>
      position === index ? { ...level, ...patch } : level,
    );
    update('levels', next);
  };
  const colorOptions = (
    level: SortLevel,
  ): { text: string; value: unknown }[] => {
    const skip = hasHeaders ? 1 : 0;
    const colors = new Map<string, string>();
    for (let r = region.row + skip; r < region.row + region.rowCount; r++) {
      const style = sheet.getActualStyle?.(r, region.col + level.column);
      const value =
        level.sortOn === 'Font Color' ? style?.foreColor : style?.backColor;
      if (typeof value === 'string' && value && value !== 'transparent')
        colors.set(value.toLowerCase(), value);
    }
    return [
      {
        text:
          level.sortOn === 'Font Color'
            ? T('noFontColor', 'No Font Color')
            : T('noCellColor', 'No Cell Color'),
        value: '',
      },
      ...[...colors.values()].map((color) => ({ text: color, value: color })),
    ];
  };
  const columnOptions = [
    { text: '', value: -1 },
    ...labels.map((label, index) => ({
      text: columnLabelDisplay(designer, label, 'columnLabelsSpaced'),
      value: index,
    })),
  ];
  const addLevel = (): void => {
    update('levels', [
      ...levels,
      { column: -1, sortOn: 'Values', order: 'A to Z', color: '' },
    ]);
    update('selected', levels.length);
  };
  const deleteLevel = (): void => {
    const next = levels.filter((_, index) => index !== selected);
    update('levels', next);
    update(
      'selected',
      Math.max(0, selected - (selected >= next.length ? 1 : 0)),
    );
  };
  const copyLevel = (): void => {
    const source = levels[selected];
    if (!source) return;
    update('levels', [
      ...levels.slice(0, selected + 1),
      { ...source },
      ...levels.slice(selected + 1),
    ]);
    update('selected', selected + 1);
  };
  const move = (delta: number): void => {
    const target = selected + delta;
    if (!levels[selected] || !levels[target]) return;
    const next = [...levels];
    [next[selected], next[target]] = [next[target]!, next[selected]!];
    update('levels', next);
    update('selected', target);
  };
  return (
    <Flex
      vertical
      gap="small"
      className="gc-custom-sort-dialog"
      data-testid="custom-sort-dialog"
    >
      <Flex className="gc-custom-sort-toolbar" align="center" wrap gap="small">
        <Button
          size="small"
          tabIndex={-1}
          data-dialog-default-enter
          icon={addIcon}
          onClick={addLevel}
        >
          {T('addLevel', 'Add Level')}
        </Button>
        <Button
          size="small"
          tabIndex={-1}
          data-dialog-default-enter
          disabled={!levels.length}
          icon={removeIcon}
          onClick={deleteLevel}
        >
          {T('deleteLevel', 'Delete Level')}
        </Button>
        <Button
          size="small"
          tabIndex={-1}
          data-dialog-default-enter
          disabled={!levels.length}
          icon={copyIcon}
          onClick={copyLevel}
        >
          {T('copyLevel', 'Copy Level')}
        </Button>
        <Button
          size="small"
          tabIndex={-1}
          data-dialog-default-enter
          disabled={selected <= 0}
          aria-label={T('moveUp', 'Move Up')}
          title={T('moveUp', 'Move Up')}
          icon={upIcon}
          onClick={() => move(-1)}
        />
        <Button
          size="small"
          tabIndex={-1}
          data-dialog-default-enter
          disabled={selected < 0 || selected >= levels.length - 1}
          aria-label={T('moveDown', 'Move Down')}
          title={T('moveDown', 'Move Down')}
          icon={downIcon}
          onClick={() => move(1)}
        />
        <Button
          size="small"
          tabIndex={-1}
          data-dialog-default-enter
          onClick={() => update('optionsOpen', true)}
        >
          {T('options', 'Options...')}
        </Button>
        <ValidationCheckbox
          label={T('myDataHasHeaders', 'My data has headers')}
          checked={hasHeaders}
          onChange={(value) => update('hasHeaders', value)}
        />
      </Flex>
      <SortLevelTable
        levels={levels}
        selected={selected}
        columnOptions={columnOptions}
        sortOption={sortOption}
        colorOptions={colorOptions}
        onLevelChange={setLevel}
        onSelect={(index) => update('selected', index)}
      />
      {data.optionsOpen === true && (
        <SortOptionsDialog data={data} update={update} />
      )}
    </Flex>
  );
};
