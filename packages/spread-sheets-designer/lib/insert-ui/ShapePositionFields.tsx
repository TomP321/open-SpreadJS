import { Flex, Input, Typography } from 'antd';
import type { FC } from 'react';
import type { DesignerShape } from '../core-internals.ts';
import { useFormatShapeText } from './format-shape-text.ts';
import { ShapeField } from './ShapeField.tsx';
import { ShapeNumberField } from './ShapeNumberField.tsx';

export interface FormattableShape extends DesignerShape {
  isCamera?(): boolean;
  isPicture?(): boolean;
}
interface ShapePositionFieldsProps {
  shape: FormattableShape;
  onChange: (patch: Record<string, unknown>) => void;
}

export const ShapePositionFields: FC<ShapePositionFieldsProps> = ({
  shape,
  onChange,
}) => {
  const text = useFormatShapeText();
  const textLabel = text('text', 'Text');
  return (
    <Flex vertical gap="small">
      <Typography.Text strong>
        {text('sizeProperties', 'Size & Properties')}
      </Typography.Text>
      <ShapeNumberField
        label={text('positionX', 'Position X')}
        value={Math.round(Number(shape.x()))}
        onChange={(x) => onChange({ position: { x } })}
      />
      <ShapeNumberField
        label={text('positionY', 'Position Y')}
        value={Math.round(Number(shape.y()))}
        onChange={(y) => onChange({ position: { y } })}
      />
      <ShapeNumberField
        label={text('sizeW', 'Size W')}
        min={1}
        value={Math.round(Number(shape.width()))}
        onChange={(width) => onChange({ position: { width } })}
      />
      <ShapeNumberField
        label={text('sizeH', 'Size H')}
        min={1}
        value={Math.round(Number(shape.height()))}
        onChange={(height) => onChange({ position: { height } })}
      />
      <ShapeNumberField
        label={text('rotation', 'Rotation')}
        min={0}
        max={359}
        value={Math.round(Number(shape.rotation?.() ?? 0))}
        onChange={(rotation) => onChange({ rotation })}
      />
      {!shape.control?.() && !shape.isCamera?.() && !shape.isPicture?.() && (
        <ShapeField label={textLabel}>
          <Input
            aria-label={textLabel}
            size="small"
            value={String(shape.text?.() ?? '')}
            onChange={(event) => onChange({ text: event.target.value })}
          />
        </ShapeField>
      )}
    </Flex>
  );
};
