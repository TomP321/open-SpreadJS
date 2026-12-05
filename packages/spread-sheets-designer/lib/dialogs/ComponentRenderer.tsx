import { Button, Input, theme } from 'antd';
import { type FC } from 'react';
import type { IComponentRenderType } from '../types.ts';
import { resolveText, uiKey } from '../resolve.ts';
import { RangePickButton } from './RangePickButton.tsx';
import { RangePickerEditor } from './RangePickerEditor.tsx';
import { ColorCombo } from './ColorCombo.tsx';
import { DialogOptionList } from './DialogOptionList.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import { TemplateCheckbox } from './TemplateCheckbox.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { useTemplateRenderContext } from './template-render-context.ts';
import {
  dh,
  getPath,
  interpolate,
  convertOption,
  normalizeColor,
  defaultPickerColor,
  type ListItem,
} from './dialog-render-values.ts';
import { TabControl } from './TabControl.tsx';
import { NumberOptions } from './NumberOptions.tsx';
import { ZoomMagnification } from './ZoomMagnification.tsx';
import { renderTemplateLayout } from './renderTemplateLayout.tsx';
import { renderSpecializedTemplate } from './renderSpecializedTemplate.tsx';

export interface ComponentRendererProps {
  component: IComponentRenderType;
}

export const ComponentRenderer: FC<ComponentRendererProps> = ({
  component,
}) => {
  const ctx = useTemplateRenderContext();
  const { data, update } = ctx;
  const { token } = theme.useToken();
  const resources = ctx.designer.resources;
  const value = getPath(data, component.bindingPath);
  const set = (next: unknown): void => update(component.bindingPath, next);
  const cls = component.className ? ` ${component.className}` : '';
  switch (component.type) {
    case 'TextEditor':
      // TASK 87: with no explicit placeholder the aria falls back to `dialogs.<uiKey(binding)>`.
      return (
        <Input
          size="small"
          className={`gc-dialog-input gc-template-input${cls}`}
          type={component.bindingPath === 'password' ? 'password' : 'text'}
          value={String(value ?? '')}
          onChange={(event) => set(event.target.value)}
          aria-label={
            component.placeholder
              ? interpolate(component.placeholder, data, resources)
              : resolveText(
                  `\${res.dialogs.${uiKey(String(component.bindingPath ?? ''))}}`,
                  resources,
                ) || String(component.bindingPath ?? '')
          }
        />
      );
    case 'TextArea':
      return (
        <Input.TextArea
          size="small"
          rows={4}
          className={`gc-dialog-input gc-template-input gc-dialog-textarea${cls}`}
          aria-label={
            component.placeholder
              ? interpolate(component.placeholder, data, resources)
              : undefined
          }
          value={String(value ?? '')}
          onChange={(event) => set(event.target.value)}
        />
      );
    case 'NumberEditor':
      return (
        <Input
          size="small"
          className={`gc-dialog-input gc-template-input gc-dialog-number${cls}`}
          type="number"
          value={Number(value ?? 0)}
          onChange={(event) =>
            set(event.target.value === '' ? 0 : Number(event.target.value))
          }
        />
      );
    case 'ComboBox': {
      // Combo items are provided by template metadata or by a matching list in the dynamic draft.
      const items =
        ((component.itemsPath
          ? getPath(data, String(component.itemsPath))
          : component.items) as ListItem[]) ?? [];
      // TASK 87: item captions may be `${res.…}` placeholders so a language package translates them.
      const options = items.map((item) => ({
        text: resolveText(String(item.text ?? item.value ?? ''), resources),
        value: item.value,
      }));
      // TASK 146 (functions/defineName ctrl "combobox|Scope:"): the trial labels the combo with the
      // row label (aria on the field AND on its dropdown button); use the template's label text.
      let comboAria = '';
      if (component.ariaLabel)
        comboAria = resolveText(String(component.ariaLabel), resources);
      else if (component.bindingPath)
        comboAria =
          resolveText(
            `\${res.dialogs.${uiKey(String(component.bindingPath))}}`,
            resources,
          ) || String(component.bindingPath);
      return (
        <DialogCombo
          className={`gc-template-combo${cls}`}
          ariaLabel={comboAria}
          value={value}
          options={options}
          onChange={(next) => set(convertOption(items, String(next)))}
        />
      );
    }
    case 'CheckBox':
      return (
        <TemplateCheckbox
          className={cls.trim()}
          checked={!!value}
          onChange={set}
          label={interpolate(component.text, data, resources)}
        />
      );
    case 'Radio':
      // With `value` the whole group shares one bindingPath, so the options are mutually exclusive.
      return (
        <TemplateRadio
          className={cls.trim()}
          value={String(component.value)}
          checked={
            component.value === undefined
              ? !!value
              : String(value) === String(component.value)
          }
          onSelect={() =>
            set(component.value === undefined ? true : component.value)
          }
          label={interpolate(component.text, data, resources)}
        />
      );
    case 'ColorPicker':
      /* TASK 146 (links-comments/insertHyperLink ctrl "combobox|Link Color:"): the trial's colour
       * editor is a swatch combo + dropdown button only — no extra hex input in the DOM.
       * TASK 149 (probe9, official): its popup is the shared colour gallery — "Theme Colors" and
       * "Standard Colors" swatches plus "No Color" and "More Colors..." menu items (no role=option
       * rows); the Settings dialogs use the very same `ColorCombo` widget. */
      return (
        <span className={`gc-dialog-color${cls}`}>
          <ColorCombo
            width={token.controlHeight * 3}
            ariaLabel={
              resolveText(
                `\${res.dialogs.${uiKey(String(component.bindingPath ?? ''))}}`,
                resources,
              ) || String(component.bindingPath ?? '')
            }
            designer={ctx.designer}
            value={normalizeColor(
              String(
                value ||
                  defaultPickerColor(ctx.designer, component.bindingPath),
              ),
            )}
            onChange={(next) => set(String(next))}
          />
        </span>
      );
    case 'Button':
      return (
        <Button
          size="small"
          className={`gc-dialog-secondary gc-template-button${cls}`}
          onClick={() => {
            if (component.command)
              update(component.bindingPath, String(component.command));
          }}
        >
          {interpolate(component.text, data, resources)}
        </Button>
      );
    case 'List': {
      // Listy wraps its rows, so the shared list owns arrow and Space navigation.
      // Template metadata stores the shared ListItem[] shape in its generic items field.
      const items =
        ((component.itemsPath
          ? getPath(data, String(component.itemsPath))
          : component.items) as ListItem[]) ?? [];
      return (
        <DialogOptionList
          className={cls.trim()}
          visibleRows={10}
          options={items.map((item, index) => ({
            key: index,
            label: resolveText(String(item.text ?? ''), resources),
            selected: String(value) === String(item.value),
          }))}
          onSelect={(index) => set(items[index]?.value)}
        />
      );
    }
    case 'TabControl':
      return (
        <TabControl
          component={component}
          ComponentRenderer={ComponentRenderer}
        />
      );
    case 'LineStylePicker':
      return (
        <DialogCombo
          className={`gc-template-combo${cls}`}
          ariaLabel={dh(ctx.designer, 'lineStyle', 'Line style')}
          value={String(value ?? 'thin')}
          options={[
            'thin',
            'medium',
            'thick',
            'double',
            'dotted',
            'dashed',
          ].map((style) => ({
            text: dh(
              ctx.designer,
              `line${style[0].toUpperCase()}${style.slice(1)}`,
              style[0].toUpperCase() + style.slice(1),
            ),
            value: style,
          }))}
          onChange={(next) => set(String(next))}
        />
      );
    case 'BorderPreview':
      return (
        <div
          className={`gc-dialog-border-preview${cls}`}
          data-preset={String(value ?? 'none')}
        >
          <span />
        </div>
      );
    case 'NumberOptions':
      return (
        <NumberOptions designer={ctx.designer} data={data} update={update} />
      );
    case 'ZoomMagnification':
      return (
        <ZoomMagnification
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'RangePickButton':
      return (
        <RangePickButton
          component={component}
          designer={ctx.designer}
          update={update}
        />
      );
    case 'RangePickerEditor':
      return (
        <RangePickerEditor
          designer={ctx.designer}
          className={component.className}
          label={
            interpolate(component.placeholder, data, resources) ||
            String(component.bindingPath ?? '')
          }
          value={String(value ?? '')}
          onChange={set}
        />
      );
    default:
      return (
        renderTemplateLayout(component, ctx, token, cls, ComponentRenderer) ??
        renderSpecializedTemplate(component, ctx) ?? (
          <div className={`gc-dialog-unknown${cls}`}>{component.type}</div>
        )
      );
  }
};
