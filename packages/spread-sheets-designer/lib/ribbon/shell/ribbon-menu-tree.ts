import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { IButtonGroup, ICommandGroup } from '../../types.ts';
import { currentRibbon } from '../../app-helpers.ts';

export function findGroup(
  designer: Designer,
  panelId: string,
  label: string,
): IButtonGroup | undefined {
  const { panels } = currentRibbon(designer);
  const panel =
    panels.find((candidate) => candidate.id === panelId) ??
    panels.find((candidate) => candidate.id === designer.activeTab) ??
    panels[0];
  return panel?.buttonGroups.find((group) => group.label === label);
}

export function findNode(
  designer: Designer,
  commandName: string,
): ICommandGroup | string | undefined {
  const { panels } = currentRibbon(designer);
  const root =
    panels.find((panel) => panel.id === designer.activeTab) ?? panels[0];
  let found: ICommandGroup | string | undefined;
  const walk = (node: ICommandGroup | string): void => {
    if (found) return;
    if (typeof node === 'string') {
      if (node === commandName) found = node;
      return;
    }
    if (node.command === commandName) {
      found = node;
      return;
    }
    for (const child of [...(node.children ?? []), ...(node.commands ?? [])])
      walk(child);
  };
  for (const group of root?.buttonGroups ?? []) walk(group.commandGroup);
  return found;
}
