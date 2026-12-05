import { Flex, Typography } from 'antd';
import type { FC, ReactNode } from 'react';
import { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';

interface PaletteResultGroupProps {
  label: string;
  children: ReactNode;
}

export const PaletteResultGroup: FC<PaletteResultGroupProps> = ({
  label,
  children,
}) => {
  const { resources } = useDesigner();
  const title = resolveText(label, resources);
  return (
    <Flex vertical role="group" aria-label={title}>
      <Typography.Text strong>{title}</Typography.Text>
      {children}
    </Flex>
  );
};
