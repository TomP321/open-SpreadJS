import { Button, Typography } from 'antd';
import type { FC } from 'react';

export interface ColorOption {
  label: string;
  color: string;
}

interface ColorPaletteGroupProps {
  title: string;
  options: ColorOption[];
  onPick: (value: string) => void;
  /** The 6-row theme grid has an extra gap after its first (base colour) row and after its last row. */
  themeGrid?: boolean;
}

/** One titled grid of 18px swatches on a 22px pitch (the swatch colour is workbook data, not a theme token). */
export const ColorPaletteGroup: FC<ColorPaletteGroupProps> = ({
  title,
  options,
  onPick,
  themeGrid = false,
}) => (
  <div role="group" aria-label={title} className="os-color-group">
    <Typography.Text strong className="os-color-group-title">
      {title}
    </Typography.Text>
    <div
      className={
        themeGrid ? 'os-color-cells os-color-cells-theme' : 'os-color-cells'
      }
    >
      {options.map(({ label, color }) => (
        <Button
          key={label}
          type="text"
          role="menuitem"
          className="os-color-cell"
          aria-label={label}
          title={label}
          tabIndex={-1}
          onClick={() => onPick(label)}
        >
          <span
            aria-hidden="true"
            className="os-color-swatch"
            style={{ background: color }}
          />
        </Button>
      ))}
    </div>
  </div>
);
