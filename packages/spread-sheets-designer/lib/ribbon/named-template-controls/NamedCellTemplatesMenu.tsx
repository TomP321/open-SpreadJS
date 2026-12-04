import { Flex, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resolveText, uiKey } from '../../resolve.ts';
import { StyleGalleryGroup } from '../style-controls/StyleGalleryGroup.tsx';
import { financialPreviews } from './financial-previews.tsx';
import { statusPreviews } from './status-previews.tsx';
import { interactionPreviews } from './interaction-previews.tsx';
import { NamedTemplateCard } from './NamedTemplateCard.tsx';

const sections = [
  { title: 'Financial', cards: financialPreviews },
  { title: 'Status & Scoring', cards: statusPreviews },
  { title: 'Data & Interaction', cards: interactionPreviews },
];

export const NamedCellTemplatesMenu: FC = () => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const label = (title: string): string =>
    resolveText(`\${res.ribbon.menus.${uiKey(title)}}`, designer.resources) || title;
  return (
    <Flex vertical gap="small" style={{ padding: token.paddingXS }}>
      {sections.map(section => (
        <StyleGalleryGroup key={section.title} title={label(section.title)}>
          {section.cards.map(template => <NamedTemplateCard key={template[0]} template={template} />)}
        </StyleGalleryGroup>
      ))}
    </Flex>
  );
};
