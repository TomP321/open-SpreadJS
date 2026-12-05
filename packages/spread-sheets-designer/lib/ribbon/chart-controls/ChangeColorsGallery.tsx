import { Flex, Typography, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import { colorPaletteLabel } from './chart-design-labels.ts';
import { ColorPaletteRow } from './ColorPaletteRow.tsx';

export const ChangeColorsGallery: FC = () => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const sections = [
    {
      title:
        resource(designer, '${res.ribbon.chartDesign.colorful}') || 'Colorful',
      keys: [
        'colorfulPalette1',
        'colorfulPalette2',
        'colorfulPalette3',
        'colorfulPalette4',
      ],
    },
    {
      title:
        resource(designer, '${res.ribbon.chartDesign.monochromatic}') ||
        'Monochromatic',
      keys: Array.from(
        { length: 13 },
        (_, index) => `monochromaticPalette${index + 1}`,
      ),
    },
  ];
  return (
    <Flex vertical gap={token.paddingXS}>
      {sections.map((section) => (
        <Flex key={section.title} vertical>
          <Typography.Text strong>{section.title}</Typography.Text>
          {section.keys.map((key, index) => (
            <ColorPaletteRow
              key={key}
              paletteKey={key}
              label={colorPaletteLabel(section.title, key, index)}
            />
          ))}
        </Flex>
      ))}
    </Flex>
  );
};
