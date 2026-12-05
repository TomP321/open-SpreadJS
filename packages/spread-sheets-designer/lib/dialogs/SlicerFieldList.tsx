import type { FC } from 'react';
import { Checkbox, Flex, theme } from 'antd';
import type { DialogData } from '../designer-api.ts';
import { T } from './t.ts';

/**
 * Insert Slicer dialog body (TASK 68): the trial lists the pivot-table fields
 * that can get a slicer; the list stays empty (like the trial) when the sheet
 * has none. Data: { fields: [{ id, pivot, field, checked }] }.
 */
export interface SlicerFieldListProps {
  data: DialogData;
  update: (path: string, value: unknown) => void;
}

export const SlicerFieldList: FC<SlicerFieldListProps> = ({ data, update }) => {
  // The Insert Slicer command supplies the field records in the dynamic dialog data.
  const fields =
    (data.fields as {
      id: string;
      pivot: string;
      field: string;
      checked?: boolean;
    }[]) ?? [];
  const { token } = theme.useToken();
  return (
    <Flex
      vertical
      gap="small"
      className="gc-slicer-field-list"
      role="listbox"
      aria-label={T('slicerFields', 'Slicer fields')}
      style={{
        background: token.colorBgContainer,
        padding: token.paddingSM,
        maxHeight: token.controlHeight * 12,
        overflowY: 'auto',
        border: `${token.lineWidth}px solid ${token.colorBorder}`,
        borderRadius: token.borderRadius,
      }}
    >
      {fields.map((item, index) => (
        <Checkbox
          key={item.id}
          className="gc-template-checkbox"
          aria-label={item.field}
          checked={!!item.checked}
          skipGroup
          onChange={(event) => {
            const next = fields.map((row, i) =>
              i === index ? { ...row, checked: event.target.checked } : row,
            );
            update('fields', next);
          }}
        >
          {item.field}
        </Checkbox>
      ))}
    </Flex>
  );
};
