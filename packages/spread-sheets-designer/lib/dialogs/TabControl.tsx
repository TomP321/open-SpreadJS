import { type FC } from 'react';
import type { IComponentRenderType } from '../types.ts';
import { FormatTabStrip } from './FormatTabStrip.tsx';
import { type TabItem } from './useDialogData.ts';
import { useTemplateRenderContext } from './template-render-context.ts';
import type { ComponentRendererProps } from './ComponentRenderer.tsx';
import { interpolate } from './dialog-render-values.ts';

interface TabControlProps {
  component: IComponentRenderType;
  ComponentRenderer: FC<ComponentRendererProps>;
}

export const TabControl: FC<TabControlProps> = ({
  component,
  ComponentRenderer,
}) => {
  const { data, designer, update } = useTemplateRenderContext();
  // TabControl metadata supplies keyed tab items through the generic template items field.
  const items = (component.items as TabItem[]) ?? [];
  const selected = items.findIndex(
    (item, index) => (item.key ?? index) === data.activeTab,
  );
  const active = Math.max(0, selected);
  const current = items[active];
  return (
    <div
      className={`gc-dialog-tabs${component.className ? ` ${component.className}` : ''}`}
    >
      <FormatTabStrip
        className="gc-dialog-tab-bar"
        items={items.map((item, index) => ({
          key: String(index),
          label: interpolate(item.text, data, designer.resources),
        }))}
        active={String(active)}
        onSelect={(key) =>
          update('activeTab', items[Number(key)]?.key ?? Number(key))
        }
      />
      <div className="gc-dialog-tab-panel" role="tabpanel">
        {(current?.children ?? []).map(
          (child: IComponentRenderType, index: number) => (
            <ComponentRenderer key={`${active}-${index}`} component={child} />
          ),
        )}
      </div>
    </div>
  );
};
