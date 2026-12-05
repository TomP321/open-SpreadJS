import { Flex, Select, Typography } from 'antd';
import type { FC } from 'react';
import type { ShapeFillRecord } from '../core-internals.ts';
import { useFormatShapeText } from './format-shape-text.ts';
import { ShapeField } from './ShapeField.tsx';
import { ShapeColorField } from './ShapeColorField.tsx';
import { ShapeNumberField } from './ShapeNumberField.tsx';

interface ShapeFillFieldsProps {
  fill: ShapeFillRecord;
  onChange: (fill: ShapeFillRecord) => void;
}

export const ShapeFillFields: FC<ShapeFillFieldsProps> = ({
  fill,
  onChange,
}) => {
  const text = useFormatShapeText();
  const label = text('fill', 'Fill');
  return (
    <Flex vertical gap="small">
      <Typography.Text strong>{label}</Typography.Text>
      <ShapeField label={label}>
        <Select
          virtual={false}
          aria-label={label}
          size="small"
          value={fill.visible === false ? 'none' : 'solid'}
          options={[
            { value: 'none', label: text('noFill', 'No fill') },
            { value: 'solid', label: text('solidFill', 'Solid fill') },
          ]}
          onChange={(value) =>
            onChange({ ...fill, visible: value === 'solid' })
          }
        />
      </ShapeField>
      {fill.visible !== false && (
        <ShapeColorField
          label={text('color', 'Color')}
          accessibleLabel={`${label}: ${text('color', 'Color')}`}
          value={fill.color}
          fallback="#4472c4"
          onChange={(color) => onChange({ ...fill, color })}
        />
      )}
      <ShapeNumberField
        label={text('transparency', 'Transparency')}
        min={0}
        max={100}
        value={Number(fill.transparency ?? 0)}
        onChange={(transparency) => onChange({ ...fill, transparency })}
      />
    </Flex>
  );
};
