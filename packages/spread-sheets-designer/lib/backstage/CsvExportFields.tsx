import { Flex } from 'antd';
import type { FC } from 'react';
import { BackstageField } from './BackstageField.tsx';
import { useBackstageText } from './useBackstageText.ts';

interface CsvExportFieldsProps {
  value: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
}

const fields = [
  ['sheetIndex', 'Sheet Index'],
  ['row', 'Row Index'],
  ['column', 'Column Index'],
  ['rowCount', 'Row Count'],
  ['columnCount', 'Column Count'],
  ['rowDelimiter', 'Row Delimiter'],
  ['columnDelimiter', 'Column Delimiter'],
];

export const CsvExportFields: FC<CsvExportFieldsProps> = ({
  value,
  onChange,
}) => {
  const bs = useBackstageText();
  return (
    <Flex vertical gap="small">
      {fields.map(([key, fallback]) => (
        <BackstageField
          key={key}
          caption={bs(`csv.${key}`, fallback)}
          value={value[key] ?? ''}
          onChange={(next) => onChange({ ...value, [key]: next })}
        />
      ))}
    </Flex>
  );
};
