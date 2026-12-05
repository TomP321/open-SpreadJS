import { Button, ColorPicker, Flex } from 'antd';
import { useState, type FC, type KeyboardEvent } from 'react';

interface CfColorPickerProps {
  'aria-label': string;
  value: string;
  onChange: (value: string) => void;
}

/** The rule draft stores the same six-digit hex strings as the previous native color field. */
export const CfColorPicker: FC<CfColorPickerProps> = ({
  'aria-label': label,
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const handleKey = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
    if (event.key === 'Enter' && open) event.stopPropagation();
  };
  return (
    <ColorPicker
      value={value}
      disabledAlpha
      destroyOnHidden
      open={open}
      onOpenChange={setOpen}
      panelRender={(panel) => (
        <Flex vertical onKeyDown={handleKey}>
          {panel}
        </Flex>
      )}
      onChange={(color) => onChange(color.toHexString())}
    >
      <Button
        size="small"
        aria-label={label}
        aria-expanded={open}
        data-dialog-default-enter={!open ? '' : undefined}
        onKeyDown={handleKey}
      >
        <span style={{ color: value }}>■</span> {value}
      </Button>
    </ColorPicker>
  );
};
