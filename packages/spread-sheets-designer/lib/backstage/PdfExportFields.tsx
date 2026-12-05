import { Flex, Typography } from 'antd';
import type { FC } from 'react';
import { BackstageField } from './BackstageField.tsx';
import { useBackstageText } from './useBackstageText.ts';

interface PdfExportFieldsProps {
  value: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
}

const fields = [
  ['title', 'Title'],
  ['author', 'Author'],
  ['application', 'Application'],
  ['subject', 'Subject'],
  ['keywords', 'Key words'],
];

export const PdfExportFields: FC<PdfExportFieldsProps> = ({
  value,
  onChange,
}) => {
  const bs = useBackstageText();
  return (
    <Flex vertical gap="small">
      <Typography.Text strong>
        {bs('basicSettings', 'Basic Settings')}
      </Typography.Text>
      {fields.map(([key, fallback]) => (
        <BackstageField
          key={key}
          caption={bs(`pdf.${key}`, fallback)}
          value={value[key] ?? ''}
          onChange={(next) => onChange({ ...value, [key]: next })}
        />
      ))}
    </Flex>
  );
};
