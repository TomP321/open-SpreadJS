import { Button, Flex, Typography } from 'antd';
import { type FC, useState } from 'react';
import { applyCalcItemDelete, moveCalcItem, solveOrderEntries } from '../pivot-designer.ts';
import { T } from '../dialogs/t.ts';
import { PivotOptionList } from './pivot-option-list.tsx';
import type { PivotBodyProps } from './types.ts';

export const SolveOrderBody: FC<PivotBodyProps> = ({ designer, data }) => {
  const [selected, setSelected] = useState(0);
  const [, bumped] = useState(0);
  const pivot = designer.activePivot();
  // Template data is the snapshot supplied by showCalcItemSolveOrder.
  const entries = pivot ? solveOrderEntries(pivot) : (Array.isArray(data.entries) ? (data.entries as { sourceName: string; calcItemName: string; formula: string }[]) : []);
  const name = designer.dialog?.name ?? 'calculatedItemSolveOrderDialogTemplate';
  const clamp = (): number => Math.min(selected, Math.max(0, entries.length - 1));
  const move = (direction: 'up' | 'down'): void => {
    const index = clamp();
    const entry = entries[index];
    if (!entry) return;
    moveCalcItem(designer, entry, direction);
    setSelected(direction === 'up' ? index - 1 : index + 1);
    bumped((value) => value + 1);
  };
  return <Flex vertical gap="small">
    <Typography.Text>{T('solveOrder', 'Solve order:')}</Typography.Text>
    <PivotOptionList label={T('solveOrder2', 'Solve order')} options={entries.map((entry, index) => ({
      label: `${entry.sourceName}[${entry.calcItemName}] = ${entry.formula}`,
      selected: index === clamp(), onSelect: () => setSelected(index),
    }))} />
    <Typography.Text>if the value in a PivotTable cell is affected by two or more calculated items, the value is determined by the last formula in the solve order.</Typography.Text>
    <Flex gap="small" wrap="wrap">
      <Button size="small" onClick={() => move('up')}>{T('moveUp', 'Move Up')}</Button>
      <Button size="small" onClick={() => move('down')}>{T('moveDown', 'Move Down')}</Button>
      <Button size="small" onClick={() => {
        const entry = entries[clamp()];
        if (!entry) return;
        applyCalcItemDelete(designer, entry.sourceName, entry.calcItemName);
        setSelected(0);
        bumped((value) => value + 1);
      }}>{T('delete', 'Delete')}</Button>
      <Button size="small" onClick={() => designer.closeDialog(name, false)}>Close</Button>
    </Flex>
  </Flex>;
};
