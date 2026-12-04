import { Checkbox, Flex } from 'antd';
import type { FC, KeyboardEvent } from 'react';
import { T } from './t.ts';

interface SeriesTrendCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Keep Trend's row as the keyboard stop, rather than its inner checkbox. */
export const SeriesTrendCheckbox: FC<SeriesTrendCheckboxProps> = ({ checked, onChange }) => {
  const label = T('trend', 'Trend');
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      onChange(!checked);
    }
  };
  return (
    <Flex tabIndex={0} onKeyDown={handleKeyDown}
      onClick={(event) => { if (event.currentTarget === event.target) onChange(!checked); }}>
      <Checkbox className="gc-template-checkbox" aria-label={label}
        checked={checked} tabIndex={-1} skipGroup
        onChange={(event) => onChange(event.target.checked)}>
        {label}
      </Checkbox>
    </Flex>
  );
};
