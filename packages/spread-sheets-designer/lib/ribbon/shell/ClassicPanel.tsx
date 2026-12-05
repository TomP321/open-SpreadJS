import type { FC } from 'react';
import type { IRibbonPanel } from '../../types.ts';
import { ribbonCollapseThresholds } from '../../config.ts';
import { useRibbonWidth } from '../../app-helpers.ts';
import { ClassicPanelGroup } from './ClassicPanelGroup.tsx';

interface ClassicPanelProps {
  panel: IRibbonPanel;
}

export const ClassicPanel: FC<ClassicPanelProps> = ({ panel }) => {
  const width = useRibbonWidth();
  const rules = ribbonCollapseThresholds[panel.id] ?? [];
  const collapsed = new Set(
    rules.filter((rule) => width <= rule.width).map((rule) => rule.label),
  );
  const folded = panel.buttonGroups.filter((group) =>
    collapsed.has(group.label ?? ''),
  );
  return (
    <>
      {panel.buttonGroups.map((group, index) => (
        <ClassicPanelGroup
          key={
            collapsed.has(group.label ?? '')
              ? `collapsed-${group.label ?? index}`
              : `${group.label ?? group.buttonGroupName ?? 'group'}-${index}`
          }
          group={group}
          panelId={panel.id}
          collapsed={collapsed.has(group.label ?? '')}
          folded={folded}
        />
      ))}
    </>
  );
};
