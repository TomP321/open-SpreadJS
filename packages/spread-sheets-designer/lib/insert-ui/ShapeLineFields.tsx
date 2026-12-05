import { Flex, Select, Typography } from 'antd';
import type { FC } from 'react';
import type { ShapeLineRecord } from '../core-internals.ts';
import { useFormatShapeText } from './format-shape-text.ts';
import { ShapeField } from './ShapeField.tsx';
import { ShapeColorField } from './ShapeColorField.tsx';
import { ShapeNumberField } from './ShapeNumberField.tsx';

interface ShapeLineFieldsProps {
  line: ShapeLineRecord;
  onChange: (line: ShapeLineRecord) => void;
}

export const ShapeLineFields: FC<ShapeLineFieldsProps> = ({
  line,
  onChange,
}) => {
  const text = useFormatShapeText();
  const label = text('line', 'Line');
  const borderLabel = text('border', 'Border');
  return (
    <Flex vertical gap="small">
      <Typography.Text strong>{label}</Typography.Text>
      <ShapeField label={borderLabel}>
        <Select
          virtual={false}
          aria-label={borderLabel}
          size="small"
          value={line.visible === false ? 'none' : 'solid'}
          options={[
            { value: 'none', label: text('noLine', 'No line') },
            { value: 'solid', label: text('solidLine', 'Solid line') },
          ]}
          onChange={(value) =>
            onChange({ ...line, visible: value === 'solid' })
          }
        />
      </ShapeField>
      {line.visible !== false && (
        <ShapeColorField
          label={text('color', 'Color')}
          accessibleLabel={`${label}: ${text('color', 'Color')}`}
          value={line.color}
          fallback="#3465a4"
          onChange={(color) => onChange({ ...line, color })}
        />
      )}
      <ShapeNumberField
        label={text('width', 'Width')}
        min={0}
        step={0.5}
        value={Number(line.width ?? 2)}
        onChange={(width) => onChange({ ...line, width })}
      />
    </Flex>
  );
};
