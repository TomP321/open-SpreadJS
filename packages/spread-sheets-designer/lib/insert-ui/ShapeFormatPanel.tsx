import { Button, Flex, Tabs, Typography, theme } from 'antd';
import type { CSSProperties, FC } from 'react';
import { useDesigner, useDesignerVersion } from '../store.ts';
import { shapesOf, extendView } from '../core-internals.ts';
import { resolveText } from '../resolve.ts';
import { PanelCloseGlyph } from '../panel-frame.tsx';
import { useFormatShapeText } from './format-shape-text.ts';
import { ShapeFillFields } from './ShapeFillFields.tsx';
import { ShapeLineFields } from './ShapeLineFields.tsx';
import {
  ShapePositionFields,
  type FormattableShape,
} from './ShapePositionFields.tsx';

export const ShapeFormatPanel: FC = () => {
  const d = useDesigner();
  useDesignerVersion();
  const text = useFormatShapeText();
  const { token } = theme.useToken();
  const name = d._formatShapePanel;
  if (!name) return null;
  const selected = shapesOf(d.getWorkbook().getActiveSheet()).get(name);
  if (!selected) return null;
  // Core picture/camera shapes optionally expose their kind through these accessors.
  const shape = extendView<FormattableShape, typeof selected>(selected);
  // A group handle may not expose the fill/line accessors.
  const fill =
    typeof shape.fill === 'function' ? shape.fill() : { visible: false };
  const line =
    typeof shape.line === 'function' ? shape.line() : { visible: false };
  const handleApply = (patch: Record<string, unknown>): void =>
    d.runUndoable('applyShapeStyle', { data: { name, ...patch } });
  const title = text('title', 'Format Shape');
  const style: CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    color: token.colorText,
    background: token.colorBgContainer,
    borderInlineStart: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
    boxShadow: token.boxShadowSecondary,
    padding: token.paddingSM,
  };
  return (
    <Flex
      vertical
      className="gc-format-shape-panel"
      role="complementary"
      aria-label={title}
      data-shape={name}
      style={style}
    >
      <Flex align="center" justify="space-between">
        <Typography.Text strong>{title}</Typography.Text>
        <Button
          type="text"
          icon={<PanelCloseGlyph />}
          aria-label={resolveText('${res.close}', d.resources) || 'Close'}
          onClick={() => {
            d._formatShapePanel = null;
            d.invalidate();
          }}
        />
      </Flex>
      <Tabs
        size="small"
        activeKey="shape"
        items={[
          {
            key: 'shape',
            label: text('shapeOptions', 'Shape Options'),
            children: (
              <Flex vertical gap="middle">
                <ShapeFillFields
                  fill={fill}
                  onChange={(next) => handleApply({ fill: next })}
                />
                <ShapeLineFields
                  line={line}
                  onChange={(next) => handleApply({ line: next })}
                />
                <ShapePositionFields shape={shape} onChange={handleApply} />
              </Flex>
            ),
          },
          // Text Options was previously only a caption; there is no second page.
          {
            key: 'text',
            label: text('textOptions', 'Text Options'),
            disabled: true,
          },
        ]}
      />
    </Flex>
  );
};
