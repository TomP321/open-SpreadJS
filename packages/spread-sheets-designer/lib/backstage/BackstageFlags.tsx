import { Checkbox, Flex } from 'antd';
import type { FC } from 'react';
import { useBackstageText } from './useBackstageText.ts';

interface BackstageFlagsProps {
  items: readonly (readonly [string, string])[];
  value: Record<string, boolean>;
  onChange: (next: Record<string, boolean>) => void;
  disabledKeys?: readonly string[];
  /** Keys that start a new group: a 20px gap is left before them. */
  groupStarts?: readonly string[];
}

export const BackstageFlags: FC<BackstageFlagsProps> = ({
  items,
  value,
  onChange,
  disabledKeys,
  groupStarts,
}) => {
  const bs = useBackstageText();
  return (
    <Flex vertical className="gc-designer-backstage-flags">
      {items.map(([key, fallback]) => (
        <Checkbox
          key={key}
          className={
            groupStarts?.includes(key)
              ? 'gc-designer-backstage-flag-group-start'
              : undefined
          }
          checked={value[key] ?? false}
          disabled={disabledKeys?.includes(key)}
          indeterminate={disabledKeys?.includes(key)}
          onChange={(event) =>
            onChange({ ...value, [key]: event.target.checked })
          }
        >
          {bs(`flag.${key}`, fallback)}
        </Checkbox>
      ))}
    </Flex>
  );
};
