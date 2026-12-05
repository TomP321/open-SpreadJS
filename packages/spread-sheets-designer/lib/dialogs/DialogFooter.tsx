import { Flex, theme } from 'antd';
import type { FC } from 'react';
import type { IComponentDialogButtonOption } from '../types.ts';
import { DialogFooterButton } from './DialogFooterButton.tsx';

interface DialogFooterProps {
  buttons: IComponentDialogButtonOption[];
  data: Record<string, unknown>;
  resources: Record<string, unknown>;
  activeTab?: string;
  onClick: (button: IComponentDialogButtonOption) => void;
}

export const DialogFooter: FC<DialogFooterProps> = ({ buttons, ...props }) => {
  const { token } = theme.useToken();
  return (
    <Flex
      data-dialog-footer=""
      gap="small"
      wrap
      justify="end"
      style={{ padding: token.paddingXS, flexShrink: 0 }}
    >
      {buttons.map((button, index) => (
        <DialogFooterButton key={index} button={button} {...props} />
      ))}
    </Flex>
  );
};
