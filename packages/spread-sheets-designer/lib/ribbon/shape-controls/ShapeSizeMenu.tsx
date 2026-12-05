import { Checkbox, Flex, Typography, theme } from 'antd';
import { useState } from 'react';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { shapesOf } from '../../core-internals.ts';
import { selectedCharts } from '../../contextual-actions/chart-selection.ts';
import { resource } from '../../app-helpers.ts';
import { ShapeDimensionField } from './ShapeDimensionField.tsx';

export const ShapeSizeMenu: FC = () => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  // A selected chart is sized the same way as a selected shape.
  const selected = [
    ...shapesOf(designer.getWorkbook().getActiveSheet())
      .all()
      .filter((shape) => shape.isSelected()),
    ...selectedCharts(designer),
  ];
  const first = selected[0];
  const [height, setHeight] = useState<number | null>(() =>
    Math.round(Number(first?.height() ?? 0)),
  );
  const [width, setWidth] = useState<number | null>(() =>
    Math.round(Number(first?.width() ?? 0)),
  );
  const [lock, setLock] = useState(false);
  const ratio =
    first && Number(first.height()) > 0
      ? Number(first.width()) / Number(first.height())
      : 1;
  const label = (key: string, fallback: string): string =>
    resource(designer, `\${res.ribbon.menus.${key}}`) || fallback;
  const handleDimension = (
    dimension: 'height' | 'width',
    value: number | null,
  ): void => {
    if (dimension === 'height') setHeight(value);
    else setWidth(value);
    if (value === null || !Number.isFinite(value) || value <= 0) return;
    for (const shape of selected) {
      if (dimension === 'height') {
        shape.height(value);
        if (lock) shape.width(Math.max(1, Math.round(value * ratio)));
      } else {
        shape.width(value);
        if (lock) shape.height(Math.max(1, Math.round(value / ratio)));
      }
    }
    designer.invalidate();
  };
  const title = label('size', 'Size');
  return (
    <Flex
      vertical
      gap="small"
      role="group"
      aria-label={title}
      style={{ padding: token.paddingXS }}
    >
      <ShapeDimensionField
        label={label('height', 'Height')}
        value={height}
        onChange={(value) => handleDimension('height', value)}
      />
      <ShapeDimensionField
        label={label('width', 'Width')}
        value={width}
        onChange={(value) => handleDimension('width', value)}
      />
      <Checkbox
        checked={lock}
        onChange={(event) => setLock(event.target.checked)}
      >
        {label('lockAspect', 'Lock aspect ratio')}
      </Checkbox>
      <Typography.Text type="secondary" style={{ textAlign: 'center' }}>
        {title}
      </Typography.Text>
    </Flex>
  );
};
