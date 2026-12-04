import { Button, Flex, theme } from 'antd';
import type { FC } from 'react';

export interface PivotOption {
  label: string;
  selected: boolean;
  onSelect: () => void;
}

export interface PivotOptionListProps {
  label: string;
  options: PivotOption[];
  multiple?: boolean;
  disabled?: boolean;
}

export const PivotOptionList: FC<PivotOptionListProps> = ({ label, options, multiple, disabled }) => {
  const { token } = theme.useToken();
  return <Flex vertical className="os-pivot-option-list" role="listbox" aria-label={label} aria-multiselectable={multiple}
    aria-disabled={disabled} style={{
      maxHeight: token.controlHeightSM * 7, overflowY: 'auto',
      border: `1px solid ${token.colorBorder}`, borderRadius: token.borderRadius,
    }}>
    {options.map((option, index) => <Button key={index} size="small"
      type={option.selected ? 'primary' : 'text'} disabled={disabled} role="option" title={option.label}
      aria-selected={option.selected} onClick={option.onSelect} block>
      {option.label}
    </Button>)}
  </Flex>;
};
