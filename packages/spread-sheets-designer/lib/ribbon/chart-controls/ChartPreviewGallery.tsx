import { Flex, Typography, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import { chartPreviewGalleries } from './chart-preview-specs.ts';
import { ChartPreviewTile } from './ChartPreviewTile.tsx';

export interface ChartPreviewGalleryProps {
  command: string;
}

export const ChartPreviewGallery: FC<ChartPreviewGalleryProps> = ({
  command,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const spec = chartPreviewGalleries[command];
  if (!spec) return null;
  return (
    <Flex vertical gap={token.paddingXS} role="group">
      {spec.sections.map((section) => (
        <Flex key={section.key} vertical>
          <Typography.Text strong>
            {resource(
              designer,
              `\${res.ribbon.insert.chartGroups.${section.key}}`,
            )}
          </Typography.Text>
          <Flex wrap="wrap">
            {section.items.map((name) => (
              <ChartPreviewTile key={name} name={name} />
            ))}
          </Flex>
        </Flex>
      ))}
    </Flex>
  );
};
