import { Flex, Typography } from 'antd';
import type { FC } from 'react';
import type { ICommandGroup } from '../../types.ts';
import { commandOf, commandTitle } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';
import { PasteTile } from './PasteTile.tsx';

interface PasteSectionProps {
  section: ICommandGroup;
}

export const PasteSection: FC<PasteSectionProps> = ({ section }) => {
  const designer = useDesigner();
  const groupName =
    (typeof section.command === 'object'
      ? section.command.commandName
      : section.command) ?? '';
  const command = commandOf(designer, groupName);
  const title = commandTitle(designer, command, groupName);
  return (
    <Flex vertical role="group" aria-label={title} className="os-cf-group">
      <Typography.Text
        strong
        className="os-cf-group-title gc-designer-paste-section-title"
      >
        {title}
      </Typography.Text>
      <Flex wrap="wrap" className="os-paste-tiles">
        {(section.children ?? []).map((item, index) => (
          <PasteTile key={index} name={String(item)} />
        ))}
      </Flex>
    </Flex>
  );
};
