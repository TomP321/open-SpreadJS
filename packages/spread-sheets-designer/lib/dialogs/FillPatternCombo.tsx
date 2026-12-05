import { useState, type FC } from 'react';
import { Button, Dropdown, Flex, Space } from 'antd';
import { uiKey } from '../resolve.ts';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { T } from './t.ts';
import { PATTERN_STYLES } from './fill-tab-state.ts';
import { PatternPreview } from './PatternPreview.tsx';

/** Pattern Style combo like the trial's: a drawn pattern preview fills the box; the popup is a
 * one-per-row list of every PatternType preview. Empty value = no pattern (blank box). */
interface FillPatternComboProps {
  value: number | undefined;
  patternColor: string;
  backgroundColor: string;
  onChange: (v: number | undefined) => void;
}

export const FillPatternCombo: FC<FillPatternComboProps> = ({
  value,
  patternColor,
  backgroundColor,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const current = PATTERN_STYLES.find((item) => item.type === value);
  const surfaceStyle = useDialogSurfaceStyle();
  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      trigger={['click']}
      destroyOnHidden
      popupRender={() => (
        <Flex
          vertical
          className="gc-fill-patstyle-popup"
          style={surfaceStyle}
          role="listbox"
          aria-label={T('patternStyle', 'Pattern Style:')}
        >
          {PATTERN_STYLES.map((item) => (
            <Button
              size="small"
              key={item.type}
              role="option"
              aria-selected={value === item.type}
              title={T(uiKey(item.name), item.name)}
              type={value === item.type ? 'primary' : 'default'}
              onClick={() => {
                onChange(item.type);
                setOpen(false);
              }}
            >
              <PatternPreview
                type={item.type}
                fg={patternColor}
                bg={
                  backgroundColor === 'transparent'
                    ? '#ffffff'
                    : backgroundColor
                }
                width={160}
                height={16}
              />
            </Button>
          ))}
        </Flex>
      )}
    >
      <Flex className="gc-fill-patstyle">
        <Space.Compact block>
          <Button
            size="small"
            role="combobox"
            aria-label={T('patternStyle', 'Pattern Style:')}
            aria-expanded={open}
            tabIndex={-1}
            data-dialog-focus-ignore
            data-dialog-default-enter
            style={{ flex: 1, minWidth: 0 }}
          >
            {current ? (
              <PatternPreview
                type={current.type}
                fg={patternColor}
                bg={
                  backgroundColor === 'transparent'
                    ? '#ffffff'
                    : backgroundColor
                }
                width={160}
                height={16}
              />
            ) : null}
          </Button>
          <Button size="small" aria-label={T('patternStyle', 'Pattern Style:')}>
            ▾
          </Button>
        </Space.Compact>
      </Flex>
    </Dropdown>
  );
};
