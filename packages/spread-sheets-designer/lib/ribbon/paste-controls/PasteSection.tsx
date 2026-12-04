import { Flex, Typography, theme } from 'antd';
import type { FC } from 'react';
import type { ICommandGroup } from '../../types.ts';
import { commandOf, commandTitle } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';
import { PasteTile } from './PasteTile.tsx';

interface PasteSectionProps { section: ICommandGroup }

export const PasteSection: FC<PasteSectionProps> = ({ section }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const groupName = (typeof section.command === 'object' ? section.command.commandName : section.command) ?? '';
  const command = commandOf(designer, groupName);
  const title = commandTitle(designer, command, groupName);
  return (
    <Flex vertical gap={token.paddingXS} role="group" aria-label={title}>
      <Typography.Text strong>{title}</Typography.Text>
      <Flex wrap="wrap" gap={token.paddingXS}>
        {(section.children ?? []).map((item, index) => <PasteTile key={index} name={String(item)} />)}
      </Flex>
    </Flex>
  );
};
