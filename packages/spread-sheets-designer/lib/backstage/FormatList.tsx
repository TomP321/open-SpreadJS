import { Radio } from 'antd';
import type { FC } from 'react';

interface FormatListProps {
  items: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
}

export const FormatList: FC<FormatListProps> = ({ items, value, onChange }) => (
  <Radio.Group className="gc-designer-backstage-formats" value={value}
    onChange={(event) => onChange(event.target.value)} role="radiogroup"
    options={items.map(({ key, label }) => ({ value: key, label }))} />
);
