import { Badge, Button, ColorPicker } from 'antd';
import type { FC } from 'react';
import { ShapeField } from './ShapeField.tsx';

interface ShapeColorFieldProps {
  label: string;
  accessibleLabel: string;
  value?: string;
  fallback: string;
  onChange: (color: string) => void;
}

export const ShapeColorField: FC<ShapeColorFieldProps> = ({
  label,
  accessibleLabel,
  value,
  fallback,
  onChange,
}) => {
  // The model can contain non-RGB theme values; keep the existing picker fallback.
  const color = value && /^#([0-9a-f]{6})$/i.test(value) ? value : fallback;
  return (
    <ShapeField label={label}>
      <ColorPicker
        value={color}
        disabledAlpha
        onChange={(next) => onChange(next.toHexString())}
      >
        <Button size="small" aria-label={accessibleLabel}>
          <Badge color={color} text={color} />
        </Button>
      </ColorPicker>
    </ShapeField>
  );
};
