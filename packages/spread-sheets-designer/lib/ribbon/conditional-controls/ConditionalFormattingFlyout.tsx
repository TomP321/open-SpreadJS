import { Divider, Flex, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import { ConditionalGalleryGroup } from './ConditionalGalleryGroup.tsx';
import { ConditionalRuleButton } from './ConditionalRuleButton.tsx';
import { DataBarGroup } from './DataBarGroup.tsx';
import { ColorScalePreview } from './ColorScalePreview.tsx';
import { IconSetPreview } from './IconSetPreview.tsx';
import { colorScalePairs, iconSetGroups } from './conditional-gallery-data.ts';

interface ConditionalFormattingFlyoutProps {
  command: string;
}

export const ConditionalFormattingFlyout: FC<
  ConditionalFormattingFlyoutProps
> = ({ command }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const label = (key: string, fallback: string): string =>
    resource(designer, `\${res.ribbon.home.${key}}`) || fallback;
  let moreCommand = 'moreIconSetRules';
  if (command === 'dataBar') moreCommand = 'moreDataBarRules';
  if (command === 'colorScalesList') moreCommand = 'moreColorScaleRules';
  // When opened as a nested flyout, keep its content scrollable inside the Designer.
  const limitToHost = (element: HTMLElement | null): void => {
    if (!element) return;
    const host = designer.host.getBoundingClientRect();
    if (host.width > 0)
      element.style.maxWidth = `${Math.max(0, host.width - 2 * token.paddingXS)}px`;
    if (host.height > 0) {
      const top = element.getBoundingClientRect().top;
      element.style.maxHeight = `${Math.max(token.controlHeight * 2, host.bottom - top - token.paddingXS)}px`;
    }
  };
  return (
    <Flex
      vertical
      ref={limitToHost}
      className="os-cf-flyout"
      style={{ overflowY: 'auto', boxSizing: 'border-box' }}
    >
      {command === 'dataBar' && (
        <>
          <DataBarGroup
            title={label('gradientFill', 'Gradient Fill')}
            kind="gradientFill"
          />
          <DataBarGroup
            title={label('solidFill', 'Solid Fill')}
            kind="solidFill"
          />
        </>
      )}
      {command === 'colorScalesList' && (
        <ConditionalGalleryGroup
          title={label('colorScalesList2', 'Color Scales')}
          columns={5}
          previewWidth={24}
          minWidth={160}
        >
          {colorScalePairs.map(([name, colors]) => (
            <ConditionalRuleButton
              key={name}
              command={name}
              label={name}
              preview={<ColorScalePreview colors={colors} />}
            />
          ))}
        </ConditionalGalleryGroup>
      )}
      {command !== 'dataBar' &&
        command !== 'colorScalesList' &&
        iconSetGroups.map(([title, ids]) => (
          <ConditionalGalleryGroup
            key={title}
            title={label(title[0].toLowerCase() + title.slice(1), title)}
            columns={2}
            previewWidth={100}
            minWidth={220}
          >
            {ids.map((id) => (
              <ConditionalRuleButton
                key={id}
                command={id}
                label={id}
                preview={<IconSetPreview id={id} />}
              />
            ))}
          </ConditionalGalleryGroup>
        ))}
      <Divider className="os-cf-divider" />
      <ConditionalRuleButton
        command={moreCommand}
        label={label(moreCommand, 'More Rules...')}
      />
    </Flex>
  );
};
