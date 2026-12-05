import { Radio } from 'antd';
import type { FC } from 'react';

interface FormatListProps {
  items: { key: string; label: string }[];
  /** Keys after which an inert, blank row is kept (the reference leaves the slot of an unavailable format). */
  blankAfter?: string;
  value: string;
  onChange: (key: string) => void;
}

export const FormatList: FC<FormatListProps> = ({
  items,
  value,
  onChange,
  blankAfter,
}) => (
  <Radio.Group
    className="gc-designer-backstage-formats"
    value={value}
    onChange={(event) => onChange(event.target.value)}
    role="radiogroup"
    options={items.flatMap(({ key, label }) =>
      key === blankAfter
        ? [
            { value: key, label },
            { value: `${key}:blank`, label: '', disabled: true },
          ]
        : [{ value: key, label }],
    )}
  />
);
