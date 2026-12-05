import { Flex, Listy, Typography, theme } from 'antd';
import type { FC } from 'react';
import type { CustomOption } from './custom-widgets.tsx';

interface DialogComboOptionsProps {
  id: string;
  label?: string;
  options: CustomOption[];
  selectedIndex: number;
  activeIndex: number;
  onHighlight: (index: number) => void;
  onPick: (index: number) => void;
}

/** Popup contents use listbox semantics; focus remains on the combobox. */
export const DialogComboOptions: FC<DialogComboOptionsProps> = ({
  id,
  label,
  options,
  selectedIndex,
  activeIndex,
  onHighlight,
  onPick,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex
      id={id}
      data-dialog-combo-options
      role="listbox"
      aria-label={label}
      onMouseDown={(event) => event.preventDefault()}
      style={{
        background: token.colorBgElevated,
        borderRadius: token.borderRadius,
        boxShadow: token.boxShadowSecondary,
        padding: token.paddingXXS,
      }}
    >
      <Listy
        items={options.map((option, index) => ({ ...option, index }))}
        rowKey="index"
        virtual={false}
        height={Math.min(Math.max(options.length, 1), 7) * token.controlHeight}
        styles={{ item: { padding: 0 }, root: { flex: 1, minWidth: 0 } }}
        itemRender={(option) => (
          <Flex
            id={id + '-' + option.index}
            role="option"
            aria-selected={option.index === selectedIndex}
            ref={
              option.index === activeIndex
                ? (element) => {
                    element?.scrollIntoView?.({ block: 'nearest' });
                  }
                : undefined
            }
            onMouseEnter={() => onHighlight(option.index)}
            onClick={() => onPick(option.index)}
            align="center"
            style={{
              minHeight: token.controlHeight,
              paddingInline: token.paddingXS,
              background:
                option.index === activeIndex
                  ? token.controlItemBgHover
                  : undefined,
              cursor: 'pointer',
            }}
          >
            <Typography.Text strong={option.index === selectedIndex}>
              {option.text}
            </Typography.Text>
          </Flex>
        )}
      />
    </Flex>
  );
};
