import { Button, Flex, Tooltip, Typography, theme } from 'antd';
import type { FC } from 'react';
import type { NamedTemplatePreview } from './preview-glyphs.tsx';

interface NamedTemplateCardProps {
  template: NamedTemplatePreview;
}

export const NamedTemplateCard: FC<NamedTemplateCardProps> = ({ template: [name, value, preview] }) => {
  const { token } = theme.useToken();
  // These previews were informational: the existing list-content command is a no-op.
  return (
    <Tooltip title={name} zIndex={10002}>
      <Button variant="text" color="default" role="menuitem" aria-label={name}
        title={name} data-command={`menu.namedCellTemplatesListContent.${name}`} data-value={name}
        style={{ width: token.controlHeight * 4, maxWidth: '100%', height: 'auto',
          padding: token.paddingXXS, whiteSpace: 'normal' }}>
        <Flex vertical align="center" gap={token.paddingXXS}>
          <div className="sd-named-template-preview" data-value={value} aria-hidden="true">
            {preview}
          </div>
          <Typography.Text>{name}</Typography.Text>
        </Flex>
      </Button>
    </Tooltip>
  );
};
