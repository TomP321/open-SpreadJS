import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { IButtonGroup } from '../../types.ts';
import { Button, Typography } from 'antd';
import { groupLabel, groupItems, nodeKey } from './group-model.ts';
import { ConfigNode } from './ConfigNode.tsx';

interface ClassicGroupProps {
  group: IButtonGroup;
}

export const ClassicGroup: FC<ClassicGroupProps> = ({ group }) => {
  const designer = useDesigner();
  const layout = groupItems(group);
  const vertical = layout.direction === 'vertical';
  const rootClass = `gc-designer-component-container gc-designer-flex-default${vertical ? ' gc-designer-component-container-vertical' : ''}${layout.className ? ` ${layout.className}` : ''}`;
  const label = groupLabel(designer, group);
  return (
    <div
      className={`gc-designer-ribbon-group${group.class ? ` ${group.class}` : ''}`}
      aria-label={label}
    >
      <div className="gc-designer-ribbon-group-content">
        <div className={rootClass} data-direction={layout.direction}>
          {layout.items.map((item, index) => (
            <ConfigNode key={nodeKey(item, index)} node={item} rootLevel />
          ))}
        </div>
      </div>
      <Typography.Text
        className="gc-designer-ribbon-group-title"
        ellipsis={{ tooltip: label }}
      >
        {label}
      </Typography.Text>
      {/* TASK 94: the trial's indicator buttons keep the raw machine name as aria-label
       * ("indicatorFonts" in every language), matching what dialog-launcher automation sees. */}
      {group.indicator && (
        <Button
          type="text"
          size="small"
          className="gc-designer-ribbon-group-indicator"
          tabIndex={-1}
          aria-label={group.indicator}
          onClick={() => {
            const tabs: Record<string, string> = {
              indicatorFonts: 'font',
              indicatorAlignment: 'alignment',
              indicatorNumbers: 'number',
            };
            const tab = tabs[group.indicator!];
            if (tab) designer.showFormatCells(tab);
            else if (
              group.indicator === 'indicatorPage' ||
              group.indicator === 'indicatorSheet'
            )
              designer.showPageSetup('page');
            else designer.executeCommand(group.indicator!);
          }}
        >
          <span
            className="gc-designer-ribbon-group-indicator-icon"
            aria-hidden="true"
          />
        </Button>
      )}
    </div>
  );
};
