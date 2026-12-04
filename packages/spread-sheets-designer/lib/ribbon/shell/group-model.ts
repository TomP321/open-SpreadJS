import type { IButtonGroup, ICommandGroup } from "../../types.ts";
import { resource } from "../../app-helpers.ts";
import { ribbonGroupLabelResources } from "../label-resources.ts";

/** TASK 87: group caption shown under a classic group / inside a collapsed group.
 * The English label stays the config identity (thresholds, metrics, command ids);
 * only the displayed text follows the loaded resource language. */
export const groupLabel = (
  d: Parameters<typeof resource>[0],
  group: IButtonGroup,
): string => {
  const fallback = group.label ?? group.buttonGroupName ?? "";
  const path = ribbonGroupLabelResources[fallback];
  return (path ? resource(d, `\${res.${path}}`) : "") || fallback;
};

export function groupItems(group: IButtonGroup): {
  items: (ICommandGroup | string)[];
  direction: string;
  className?: string;
  rootNode?: ICommandGroup;
} {
  const raw = group.commandGroup;
  const children = raw.children ?? raw.commands ?? [];
  if (
    children.length === 1 &&
    typeof children[0] === "object" &&
    !children[0].command &&
    (children[0].children || children[0].commands)
  ) {
    const node = children[0] as ICommandGroup;
    return {
      items: node.children ?? node.commands ?? [],
      direction: node.direction ?? "row",
      className: node.className,
      rootNode: node,
    };
  }
  return {
    items: children as (ICommandGroup | string)[],
    direction: raw.direction ?? "row",
    className: raw.className,
  };
}

export function nodeKey(node: ICommandGroup | string, index: number): string {
  if (typeof node === "string") return `${node}-${index}`;
  return `${typeof node.command === "string" ? node.command : "node"}-${index}`;
}
