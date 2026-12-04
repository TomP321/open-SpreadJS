import type { FC } from "react";
import type { IButtonGroup } from "../../types.ts";
import { groupItems, nodeKey } from "./group-model.ts";
import { ConfigNode } from "./ConfigNode.tsx";

interface ToolbarGroupProps {
  group: IButtonGroup;
}

export const ToolbarGroup: FC<ToolbarGroupProps> = ({
  group,
}) => {
  const layout = groupItems(group);
  return (
    <div
      className={`gc-designer-ribbon-toolbar-group ${group.buttonGroupName?.toLowerCase().replace(/\W+/g, "-") ?? ""}`}
      data-group={group.buttonGroupName}
    >
      {layout.items.map((item, index) => (
        <ConfigNode key={nodeKey(item, index)} node={item} />
      ))}
    </div>
  );
};
