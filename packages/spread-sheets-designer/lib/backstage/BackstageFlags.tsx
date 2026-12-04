import { Checkbox, Flex } from 'antd';
import type { FC } from 'react';
import { useBackstageText } from './useBackstageText.ts';

interface BackstageFlagsProps {
  items: readonly (readonly [string, string])[];
  value: Record<string, boolean>;
  onChange: (next: Record<string, boolean>) => void;
  disabledKeys?: readonly string[];
}

export const BackstageFlags: FC<BackstageFlagsProps> = ({ items, value, onChange, disabledKeys }) => {
  const bs = useBackstageText();
  return (
    <Flex vertical gap="small">
      {items.map(([key, fallback]) => (
        <Checkbox key={key} checked={value[key] ?? false}
          disabled={disabledKeys?.includes(key)} indeterminate={disabledKeys?.includes(key)}
          onChange={(event) => onChange({ ...value, [key]: event.target.checked })}>
          {bs(`flag.${key}`, fallback)}
        </Checkbox>
      ))}
    </Flex>
  );
};
