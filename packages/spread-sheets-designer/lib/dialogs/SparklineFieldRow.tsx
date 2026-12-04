import { Flex, Input } from 'antd';
import type { FC } from 'react';
import type { DesignerApi } from '../designer-api.ts';
import type { SparkField } from '../sparkline-dialog-specs.ts';
import { CustomSelect } from './custom-widgets.tsx';
import { RangePickButton } from './RangePickButton.tsx';

interface SparklineFieldRowProps {
  field: SparkField;
  value: string;
  designer: DesignerApi;
  update: (path: string | undefined, value: unknown) => void;
}

export const SparklineFieldRow: FC<SparklineFieldRowProps> = ({ field, value, designer, update }) => {
  const bindingPath = `fields.${field.key}`;
  const handleChange = (next: unknown): void => update(bindingPath, String(next ?? ''));
  const inputId = `gc-spark-${field.key}`;
  return (
    <div className="gc-formula-sparkline-row">
      <label className="gc-dialog-label gc-formula-sparkline-label" htmlFor={inputId}>{field.label}</label>
      {field.kind === 'select' ? (
        <CustomSelect className="gc-dialog-select gc-formula-sparkline-input" ariaLabel={field.label}
          value={value} options={field.options ?? []} onChange={handleChange} />
      ) : (
        <Flex align="center" className="gc-sparkline-field-editor">
          {/* Even numeric arguments accept raw Excel tokens, not parsed numbers. */}
          <Input size="small" id={inputId} className={`gc-dialog-input gc-template-input gc-formula-sparkline-input${field.kind === 'range' ? ' range-input' : ''}`}
            type="text" value={value} onChange={(event) => handleChange(event.target.value)} aria-label={field.label.replace(/:$/, '')} />
          {field.kind === 'range' &&
            <RangePickButton component={{ bindingPath }} designer={designer} update={update} />}
        </Flex>
      )}
    </div>
  );
};
