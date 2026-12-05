import React from 'react';
import { Input, theme } from 'antd';
import { DialogCombo } from './DialogCombo.tsx';
import type { DialogData } from '../designer-api.ts';
import type { BarcodeField } from './barcode-fields.ts';
import { T } from './t.ts';
import { uiKey } from '../resolve.ts';

interface BarcodeFieldRowProps {
  field: BarcodeField;
  data: DialogData;
  update: (path: string, value: unknown) => void;
}

export const BarcodeFieldRow: React.FC<BarcodeFieldRowProps> = ({
  field: [label, path, kind, options],
  data,
  update,
}) => {
  const value = String(data[path] ?? '');
  const change = (next: string) => update(path, next);
  const { token } = theme.useToken();
  let editor: React.ReactNode;
  switch (kind) {
    case 'combo':
      editor = (
        <DialogCombo
          className="gc-barcode-combo"
          ariaLabel={label}
          value={value}
          options={(options ?? []).map((option) => ({
            text: option,
            value: option,
          }))}
          onChange={(next) => change(String(next))}
        />
      );
      break;
    case 'color':
      editor = (
        <Input
          size="small"
          className="gc-barcode-input"
          aria-label={label}
          value={value}
          suffix={
            <span
              aria-hidden="true"
              style={{
                background: value || 'transparent',
                width: token.controlHeightXS,
                height: token.controlHeightXS,
                border: `1px solid ${token.colorBorder}`,
              }}
            />
          }
          onChange={(event) => change(event.target.value)}
        />
      );
      break;
    default:
      editor = (
        <Input
          size="small"
          className="gc-barcode-input"
          type={kind === 'number' ? 'number' : 'text'}
          aria-label={label}
          value={value}
          onChange={(event) => change(event.target.value)}
        />
      );
  }
  return (
    <div className="gc-dialog-column-set gc-barcode-row">
      <span className="gc-dialog-label">{T(uiKey(label), label)}</span>
      {editor}
    </div>
  );
};
