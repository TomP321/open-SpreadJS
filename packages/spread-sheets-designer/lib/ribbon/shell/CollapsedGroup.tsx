import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { IButtonGroup } from '../../types.ts';
import { CollapsedGroupTrigger } from '../dropdown-controls/CollapsedGroupTrigger.tsx';
import { groupLabel } from './group-model.ts';
import { collapsedGroupMetrics } from './collapsed-group-metrics.ts';

interface CollapsedGroupProps {
  group: IButtonGroup;
  panelId: string;
  suffix?: string;
}

export const CollapsedGroup: FC<CollapsedGroupProps> = ({
  group,
  panelId,
  suffix = '',
}) => {
  const designer = useDesigner();
  const commandId = `ribbon.ribbonGroupId.${group.thumbnailGroupId ?? group.label ?? 'group'}${suffix}`;
  const metrics = collapsedGroupMetrics[group.label ?? ''] ?? {
    width: 55,
    height: 74,
  };
  return (
    <CollapsedGroupTrigger
      group={group}
      commandId={commandId}
      metrics={metrics}
      menuKey={`group:${panelId}:${group.label ?? ''}`}
      shown={groupLabel(designer, group)}
    />
  );
};
