import { Divider, Flex, Radio, theme } from 'antd';
import type { FC } from 'react';
import type { IComponentRenderType } from '../types.ts';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { useTemplateRenderContext } from './template-render-context.ts';
import type { ComponentRendererProps } from './ComponentRenderer.tsx';
import { getPath, interpolate } from './dialog-render-values.ts';

export function renderTemplateLayout(
  component: IComponentRenderType,
  ctx: ReturnType<typeof useTemplateRenderContext>,
  token: ReturnType<typeof theme.useToken>['token'],
  cls: string,
  ComponentRenderer: FC<ComponentRendererProps>,
) {
  const { data } = ctx;
  const resources = ctx.designer.resources;
  switch (component.type) {
    case 'TextBlock':
      return (
        <Flex
          className={`gc-dialog-text${cls}`}
          style={{
            display: 'block',
            color: token.colorText,
            fontSize: token.fontSize,
            lineHeight: token.lineHeight,
            paddingBlock: 0,
            overflowWrap: 'anywhere',
          }}
        >
          {interpolate(component.text, data, resources)}
        </Flex>
      );
    case 'LabelLine':
      if (component.text)
        return (
          <fieldset className={`gc-label-line gc-label-line-flow${cls}`}>
            <legend>{interpolate(component.text, data, resources)}</legend>
          </fieldset>
        );
      return (
        <Divider
          className={`gc-template-divider${cls}`}
          style={{
            marginBlock: token.marginSM,
            borderColor: token.colorBorderSecondary,
          }}
        />
      );
    case 'ColumnSet':
      return (
        <Flex
          className={`gc-dialog-column-set gc-template-row${cls}`}
          wrap
          style={{ minWidth: 0, maxWidth: '100%' }}
        >
          {component.children?.map((child, index) => (
            <ComponentRenderer key={index} component={child} />
          ))}
        </Flex>
      );
    case 'FlexContainer':
    case 'Container':
      return (
        <Flex
          vertical
          className={`gc-dialog-container gc-template-container${cls}`}
          style={{ minWidth: 0, maxWidth: '100%' }}
        >
          {component.children?.length
            ? component.children.map((child, index) => (
                <ComponentRenderer key={index} component={child} />
              ))
            : interpolate(component.text, data, resources)}
        </Flex>
      );
    case 'GroupBox': {
      const children = component.children ?? [];
      const radios = children.filter((child) => child.type === 'Radio');
      const binding = radios[0]?.bindingPath;
      const commonBinding =
        binding !== undefined &&
        radios.length === children.length &&
        radios.every(
          (child) => child.bindingPath === binding && child.value !== undefined,
        );
      const kids = children.map((child, index) => (
        <ComponentRenderer key={index} component={child} />
      ));
      const label = interpolate(component.text, data, resources);
      // Mixed bindings retain their individual checked states rather than being coerced into one value.
      if (commonBinding)
        return (
          <TemplateGroupBox
            className={`gc-dialog-groupbox${cls}`}
            label={label}
          >
            <Radio.Group
              orientation="vertical"
              aria-label={label}
              value={String(getPath(data, binding))}
            >
              {kids}
            </Radio.Group>
          </TemplateGroupBox>
        );
      return (
        <TemplateGroupBox className={`gc-dialog-groupbox${cls}`} label={label}>
          {radios.length ? <CustomRadioGroup>{kids}</CustomRadioGroup> : kids}
        </TemplateGroupBox>
      );
    }
    case 'Column':
      return (
        <Flex
          vertical
          className={`gc-dialog-column gc-template-column${cls}`}
          style={{
            minWidth: 0,
            maxWidth: '100%',
            width: component.width ? String(component.width) : undefined,
          }}
        >
          {component.children?.map((child, index) => (
            <ComponentRenderer key={index} component={child} />
          ))}
        </Flex>
      );
    default:
      return undefined;
  }
}
