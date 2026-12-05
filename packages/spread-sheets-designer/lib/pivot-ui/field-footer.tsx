import { Button, Flex } from 'antd';
import type { FC } from 'react';

export interface PivotFieldFooterProps {
  label: string;
  onFormat: () => void;
  onConfirm: (ok: boolean) => void;
}

export const PivotFieldFooter: FC<PivotFieldFooterProps> = ({
  label,
  onFormat,
  onConfirm,
}) => (
  <Flex justify="space-between" wrap="wrap" gap="small" data-dialog-footer>
    <Button size="small" onClick={onFormat}>
      {label}
    </Button>
    <Flex gap="small">
      <Button
        size="small"
        type="primary"
        data-dialog-primary
        onClick={() => onConfirm(true)}
      >
        OK
      </Button>
      <Button size="small" onClick={() => onConfirm(false)}>
        Cancel
      </Button>
    </Flex>
  </Flex>
);
