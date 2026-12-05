import type { FC } from 'react';
import { RowCheckbox } from './RowCheckbox.tsx';
import { T } from './t.ts';

interface SeriesTrendCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Keep Trend's row as the keyboard stop, rather than its inner checkbox. */
export const SeriesTrendCheckbox: FC<SeriesTrendCheckboxProps> = ({
  checked,
  onChange,
}) => (
  <RowCheckbox
    label={T('trend', 'Trend')}
    checked={checked}
    onChange={onChange}
  />
);
