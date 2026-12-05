import { Input } from 'antd';
import { type FC } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';

interface NumberOptionsProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

export const NumberOptions: FC<NumberOptionsProps> = ({
  designer,
  data,
  update,
}) => {
  const category = String(data.category ?? 'General');
  if (category === 'General') return null;
  return (
    <div className="gc-format-number-options-content">
      <div className="gc-dialog-label">
        {resolveText('${res.formatDialog.type}', designer.resources) || 'Type:'}
      </div>
      <Input
        size="small"
        className="gc-format-code-input"
        value={String(data.formatCode ?? '')}
        onChange={(event) => update('formatCode', event.target.value)}
      />
      {[
        'Number',
        'Currency',
        'Accounting',
        'Percentage',
        'Scientific',
        'Fraction',
      ].includes(category) && (
        <>
          <div className="gc-dialog-label">
            {resolveText(
              '${res.formatDialog.decimalPlaces}',
              designer.resources,
            ) || 'Decimal places:'}
          </div>
          <Input
            size="small"
            className="gc-format-decimal-input"
            type="number"
            value={Number(data.decimalPlaces ?? 2)}
            onChange={(event) =>
              update('decimalPlaces', Number(event.target.value))
            }
          />
        </>
      )}
    </div>
  );
};
