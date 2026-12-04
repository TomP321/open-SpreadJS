import type { FC } from 'react';
import { RowCheckbox } from './RowCheckbox.tsx';

interface FormatCheckProps {
  text: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  className?: string;
}

export const FormatCheck: FC<FormatCheckProps> = ({ text, checked, onChange, className }) => (
  <RowCheckbox className={className} label={text} checked={checked} onChange={onChange} />
);
