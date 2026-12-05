import { Flex, Input, theme } from 'antd';
import type { FC } from 'react';
import type { DesignerApi } from '../designer-api.ts';
import type { SparkField } from '../sparkline-dialog-specs.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { RangePickButton } from './RangePickButton.tsx';

interface SparklineFieldRowProps {
  field: SparkField;
  value: string;
  designer: DesignerApi;
  update: (path: string | undefined, value: unknown) => void;
}

export const SparklineFieldRow: FC<SparklineFieldRowProps> = ({
  field,
  value,
  designer,
  update,
}) => {
  const { token } = theme.useToken();
  const editorStyle = { flex: `1 1 ${token.controlHeight * 6}px`, minWidth: 0 };
  const bindingPath = `fields.${field.key}`;
  const handleChange = (next: unknown): void =>
    update(bindingPath, String(next ?? ''));
  const inputId = `gc-spark-${field.key}`;
  return (
    <Flex wrap align="center" gap="small" className="gc-formula-sparkline-row">
      <label
        className="gc-dialog-label gc-formula-sparkline-label"
        htmlFor={inputId}
        style={{
          flex: `0 1 ${token.controlHeight * 4}px`,
          overflowWrap: 'anywhere',
        }}
      >
        {field.label}
      </label>
      {field.kind === 'select' ? (
        <DialogCombo
          className="gc-formula-sparkline-combo"
          style={editorStyle}
          ariaLabel={field.label}
          value={value}
          options={field.options ?? []}
          onChange={handleChange}
        />
      ) : (
        <Flex
          align="center"
          gap="small"
          className="gc-sparkline-field-editor"
          style={editorStyle}
        >
          {/* Even numeric arguments accept raw Excel tokens, not parsed numbers. */}
          <Input
            size="small"
            id={inputId}
            className={`gc-dialog-input gc-template-input gc-formula-sparkline-input${field.kind === 'range' ? ' range-input' : ''}`}
            type="text"
            value={value}
            onChange={(event) => handleChange(event.target.value)}
            aria-label={field.label.replace(/:$/, '')}
          />
          {field.kind === 'range' && (
            <RangePickButton
              component={{ bindingPath }}
              designer={designer}
              update={update}
            />
          )}
        </Flex>
      )}
    </Flex>
  );
};
