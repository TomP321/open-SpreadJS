import { Input } from 'antd';
import type { FC } from 'react';
import { T } from './t.ts';

interface StyleNameFieldProps {
  inputId: string;
  value: string;
  onChange: (value: string) => void;
}

export const StyleNameField: FC<StyleNameFieldProps> = ({ inputId, value, onChange }) => (
  <div className="gc-table-style-name">
    <label className="gc-dialog-label" htmlFor={inputId}>{T('name2', 'Name:')}</label>
    <Input size="small" id={inputId} className="gc-table-style-name-input"
      value={value} onChange={(event) => onChange(event.target.value)} />
  </div>
);
