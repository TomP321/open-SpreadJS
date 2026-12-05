import { Flex, Select, Typography } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../store.ts';
import { useBackstageText } from './useBackstageText.ts';

interface SheetSelectProps {
  value: string;
  onChange: (value: string) => void;
}

export const SheetSelect: FC<SheetSelectProps> = ({ value, onChange }) => {
  const d = useDesigner();
  const bs = useBackstageText();
  const caption = bs('chooseSheet', 'Choose the sheet to export:');
  const options = [
    { value: 'all', label: bs('all', 'All') },
    ...d.getWorkbook().sheets.map((entry, index) => ({
      value: String(index),
      label: entry.name(),
    })),
  ];
  return (
    <Flex vertical gap="small">
      <Typography.Text>{caption}</Typography.Text>
      <Select
        aria-label={caption}
        value={value}
        onChange={onChange}
        options={options}
        virtual={false}
        getPopupContainer={(trigger: HTMLElement) =>
          trigger.closest<HTMLElement>('.gc-designer-backstage') ?? d.host
        }
      />
    </Flex>
  );
};
