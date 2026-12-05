import { Button, Flex } from 'antd';
import type { FC } from 'react';
import { T } from './t.ts';

interface StyleElementActionsProps {
  onFormat: () => void;
  onClear: () => void;
}

export const StyleElementActions: FC<StyleElementActionsProps> = ({
  onFormat,
  onClear,
}) => (
  <Flex gap="small" justify="center" wrap className="gc-table-style-buttons">
    <Button size="small" onClick={onFormat}>
      {T('format3', 'Format')}
    </Button>
    <Button size="small" onClick={onClear}>
      {T('clear', 'Clear')}
    </Button>
  </Flex>
);
