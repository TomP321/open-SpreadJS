import { Button, Dropdown, Flex, Space, theme } from 'antd';
import {
  useRef,
  useState,
  type ComponentRef,
  type FC,
  type KeyboardEvent,
} from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { SettingValue } from '../settings-model.ts';
import { ColorComboPalette } from './ColorComboPalette.tsx';

interface ColorComboProps {
  value: string;
  width: number;
  ariaLabel: string;
  designer: Designer;
  onChange: (value: SettingValue) => void;
}

/** Workbook theme palette, with its existing resolved color values and custom color dialog. */
export const ColorCombo: FC<ColorComboProps> = ({
  value,
  width,
  ariaLabel,
  designer,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const field = useRef<ComponentRef<typeof Button>>(null);
  const { token } = theme.useToken();
  const pick = (color: string): void => {
    onChange(color);
    setOpen(false);
  };
  const moreColors = (): void => {
    setOpen(false);
    designer.showDialog(
      'tabColorDialog',
      { red: '', green: '', blue: '', current: value || '#FFFFFF' },
      (data: Record<string, unknown>) => {
        const hex = ['red', 'green', 'blue']
          .map((key) =>
            Math.max(0, Math.min(255, Number(data[key]) || 0))
              .toString(16)
              .padStart(2, '0'),
          )
          .join('');
        if (['red', 'green', 'blue'].every((key) => data[key] === '')) pick('');
        else pick(`#${data.pickerSelected ? hex : hex.toUpperCase()}`);
      },
    );
  };
  const handleKey = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      setOpen((current) => !current);
    }
  };
  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      trigger={['click']}
      destroyOnHidden
      popupRender={() => (
        <ColorComboPalette
          designer={designer}
          label={ariaLabel}
          onPick={pick}
          onMoreColors={moreColors}
        />
      )}
    >
      <Flex style={{ width, minWidth: 0, maxWidth: '100%' }}>
        <Space.Compact block>
          <Button
            ref={field}
            size="small"
            role="combobox"
            aria-haspopup="true"
            aria-expanded={open}
            aria-label={ariaLabel}
            onKeyDown={handleKey}
            style={{ flex: 1, minWidth: 0 }}
          >
            <span
              aria-hidden="true"
              style={{
                display: 'block',
                width: '100%',
                height: token.controlHeightSM / 2,
                background: value || 'transparent',
                border: `${token.lineWidth}px solid ${token.colorBorder}`,
              }}
            />
          </Button>
          <Button
            size="small"
            aria-label={ariaLabel}
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => field.current?.focus()}
          >
            <span aria-hidden="true">▾</span>
          </Button>
        </Space.Compact>
      </Flex>
    </Dropdown>
  );
};
