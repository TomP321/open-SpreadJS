import { Button, Flex, Typography } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import type { NamedTemplatePreview } from './preview-glyphs.tsx';

interface NamedTemplateCardProps {
  template: NamedTemplatePreview;
}

export const NamedTemplateCard: FC<NamedTemplateCardProps> = ({
  template: [name, value, preview],
}) => {
  // These previews were informational: the existing list-content command is a no-op.
  return (
    <Tooltip title={name} zIndex={10002}>
      <Button
        variant="text"
        color="default"
        role="menuitem"
        aria-label={name}
        title={name}
        data-command={`menu.namedCellTemplatesListContent.${name}`}
        data-value={name}
        className="os-template-card"
      >
        <Flex vertical align="flex-start">
          <div className="os-template-frame">
            <div
              className="sd-named-template-preview"
              data-value={value}
              aria-hidden="true"
            >
              {preview}
            </div>
          </div>
          <Typography.Text>{name}</Typography.Text>
        </Flex>
      </Button>
    </Tooltip>
  );
};
