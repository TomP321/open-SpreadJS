import { useState, type CSSProperties, type FC } from 'react';
import { Button, Dropdown, Flex, Space, theme } from 'antd';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GCRoot } from '../core-internals.ts';
import { paletteColor } from './palette-colors.ts';
import { PaletteGrid } from './PaletteGrid.tsx';

/** Dropdown color button like the trial's: full-width swatch + 19px arrow column; the popup
 * shows the palette grid. `value` is the display name/hex the style stores; `''` renders black. */
interface ColorDropdownProps {
  gc: GCRoot;
  value: string;
  onChange: (v: string) => void;
  className?: string;
  style?: CSSProperties;
  ariaLabel: string;
  designer?: Designer;
}

export const ColorDropdown: FC<ColorDropdownProps> = ({
  gc,
  value,
  onChange,
  className,
  style,
  ariaLabel,
  designer,
}) => {
  const [open, setOpen] = useState(false);
  /* TASK 149 (probe-official21): "More Colors..." opens the trial's RGB color editor — the same
   * tabColorDialog the ribbon color menu uses, then stores the picked hex. */
  const moreColors = (): void => {
    setOpen(false);
    if (!designer) return;
    designer.showDialog(
      'tabColorDialog',
      {
        red: '',
        green: '',
        blue: '',
        current: value === '' ? '#FFFFFF' : paletteColor(gc, value),
      },
      (submitted: Record<string, unknown>) => {
        if (
          ['red', 'green', 'blue'].every(
            (key) => submitted[key] === '' || submitted[key] === undefined,
          )
        ) {
          onChange('');
          return;
        }
        const hex = ['red', 'green', 'blue']
          .map((key) =>
            Math.max(0, Math.min(255, Number(submitted[key]) || 0))
              .toString(16)
              .padStart(2, '0'),
          )
          .join('');
        onChange(`#${hex}`.toUpperCase());
      },
    );
  };
  const { token } = theme.useToken();
  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      trigger={['click']}
      destroyOnHidden
      popupRender={() => (
        <Flex
          style={{
            background: token.colorBgElevated,
            padding: token.paddingXS,
            boxShadow: token.boxShadowSecondary,
            borderRadius: token.borderRadius,
          }}
        >
          <PaletteGrid
            gc={gc}
            onPick={(name) => {
              onChange(name);
              setOpen(false);
            }}
            onNoColor={() => {
              onChange('');
              setOpen(false);
            }}
            onMoreColors={designer ? moreColors : undefined}
          />
        </Flex>
      )}
    >
      <Flex
        className={`gc-num-colordd${className ? ` ${className}` : ''}`}
        style={style}
      >
        <Space.Compact block>
          <Button
            size="small"
            role="combobox"
            aria-label={ariaLabel}
            aria-expanded={open}
            tabIndex={-1}
            data-dialog-focus-ignore
            data-dialog-default-enter
            style={{ flex: 1, minWidth: 0 }}
          >
            <Flex
              className="gc-num-colordd-swatch"
              style={{
                background: paletteColor(gc, value === '' ? '#000000' : value),
                flex: 1,
              }}
            />
          </Button>
          <Button size="small" aria-label={ariaLabel}>
            ▾
          </Button>
        </Space.Compact>
      </Flex>
    </Dropdown>
  );
};
