import { Button, Dropdown, Flex, Space, Typography } from 'antd';
import {
  useId,
  useRef,
  type FC,
  type ComponentRef,
  type CSSProperties,
} from 'react';
import type { CustomOption } from './custom-widgets.tsx';
import { DialogComboOptions } from './DialogComboOptions.tsx';
import { useDialogCombo } from './useDialogCombo.ts';

interface DialogComboProps {
  value: unknown;
  options: CustomOption[];
  onChange: (value: unknown) => void;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  fieldTabIndex?: number;
  style?: CSSProperties;
  swatchStyle?: CSSProperties;
  displayText?: string;
  initialHighlight?: number;
}

/** Ant Design popup and buttons with the dialog's non-editable combo keyboard
 * contract. Select itself commits on Tab and wraps arrows; the binding commits
 * only on explicit selection, independently of the highlighted option. */
export const DialogCombo: FC<DialogComboProps> = ({
  value,
  options,
  onChange,
  ariaLabel,
  className,
  disabled,
  fieldTabIndex,
  style,
  swatchStyle,
  displayText,
  initialHighlight,
}) => {
  const id = useId();
  const field = useRef<ComponentRef<typeof Button>>(null);
  const {
    activeIndex,
    setActiveIndex,
    selectedIndex,
    expanded,
    handleOpenChange,
    handlePick,
    handleKeyDown,
  } = useDialogCombo(value, options, onChange, disabled, initialHighlight);
  return (
    <Dropdown
      open={expanded}
      onOpenChange={handleOpenChange}
      disabled={disabled}
      trigger={['click']}
      destroyOnHidden
      popupRender={() => (
        <DialogComboOptions
          id={id}
          label={ariaLabel}
          options={options}
          selectedIndex={selectedIndex}
          activeIndex={activeIndex}
          onHighlight={setActiveIndex}
          onPick={handlePick}
        />
      )}
    >
      <Flex className={className} style={style} onKeyDown={handleKeyDown}>
        <Space.Compact block>
          <Button
            ref={field}
            size="small"
            role="combobox"
            aria-label={ariaLabel}
            aria-haspopup="listbox"
            aria-disabled={disabled || undefined}
            aria-expanded={expanded}
            aria-controls={expanded ? id : undefined}
            aria-activedescendant={
              expanded && options[activeIndex]
                ? id + '-' + activeIndex
                : undefined
            }
            tabIndex={fieldTabIndex ?? (disabled ? -1 : 0)}
            disabled={disabled}
            style={{ flex: 1, minWidth: 0, justifyContent: 'start' }}
          >
            {swatchStyle ? (
              <Flex
                flex={1}
                className="gc-combo-swatch"
                style={{ ...swatchStyle, alignSelf: 'stretch' }}
              >
                <span aria-hidden="true" />
              </Flex>
            ) : (
              <Typography.Text ellipsis disabled={disabled}>
                {displayText ?? options[selectedIndex]?.text ?? ''}
              </Typography.Text>
            )}
          </Button>
          <Button
            size="small"
            aria-label={ariaLabel}
            tabIndex={-1}
            disabled={disabled}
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
