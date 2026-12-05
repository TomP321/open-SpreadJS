import { Button, Flex, Typography } from 'antd';
import type { FC } from 'react';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { CellStatesTable } from './CellStatesTable.tsx';
import type { CellStateRow } from './cell-state-model.ts';
import type { Props } from './cell-state-dialog-props.ts';
import { T } from './t.ts';

/** The manager body: the toolstrip, the three-column list and its selection. */
export const CellStatesManagerBody: FC<Props> = ({
  designer,
  data,
  update,
}) => {
  const surface = useDialogSurfaceStyle();
  // The Cell States manager supplies this row array through untyped dialog data.
  const rows = (data.rows ?? []) as CellStateRow[];
  const selected = Number(data.selected ?? -1);
  return (
    <Flex
      vertical
      gap="small"
      className="gc-cell-states-manager"
      style={surface}
    >
      <Typography.Text className="gc-cell-states-title">
        {T('cellStateList', 'Cell State list:')}
      </Typography.Text>
      <Flex wrap gap="small" className="gc-cell-states-toolbar">
        <Button
          size="small"
          icon={<span aria-hidden="true">+</span>}
          onClick={() => designer.addCellState()}
        >
          {T('addCellStates', 'Add Cell States')}
        </Button>
        <Button
          size="small"
          icon={<span aria-hidden="true">−</span>}
          onClick={() => designer.removeCellState()}
        >
          {T('removeCellState', 'Remove Cell State')}
        </Button>
      </Flex>
      <CellStatesTable
        rows={rows}
        selected={selected}
        onSelect={(index) => update('selected', index)}
      />
    </Flex>
  );
};
