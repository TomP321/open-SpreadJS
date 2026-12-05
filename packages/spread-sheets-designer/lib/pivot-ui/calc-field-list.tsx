import type { FC } from 'react';
import { PivotOptionList } from './pivot-option-list.tsx';

export interface CalcFieldListProps {
  items: string[];
  selected: number;
  onSelect: (index: number) => void;
  label: string;
}

export const CalcFieldList: FC<CalcFieldListProps> = ({
  items,
  selected,
  onSelect,
  label,
}) => (
  <PivotOptionList
    label={label}
    options={items.map((name, index) => ({
      label: name,
      selected: index === selected,
      onSelect: () => onSelect(index),
    }))}
  />
);
