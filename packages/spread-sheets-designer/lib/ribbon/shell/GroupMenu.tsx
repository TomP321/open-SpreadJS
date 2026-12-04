import type { FC } from "react";
import { useDesigner } from "../../store.ts";
import { Flex, Typography, theme } from "antd";
import { resource } from "../../app-helpers.ts";
import { ribbonGroupLabelResources } from "../label-resources.ts";
import { GroupFlyoutContext } from "../dropdown-controls/group-flyout-context.ts";
import { groupItems, nodeKey } from "./group-model.ts";
import { ConfigNode } from "./ConfigNode.tsx";
import { findGroup } from "./ribbon-menu-tree.ts";

interface GroupMenuProps {
  command: string;
}

export const GroupMenu: FC<GroupMenuProps> = ({ command }) => {
  const d = useDesigner();
  const { token } = theme.useToken();
  const [, panelId, ...labelParts] = command.split(":");
  const label = labelParts.join(":");
  const group = findGroup(d, panelId, label);
  if (!group) return <div className="gc-designer-ribbon-menu-list" />;
  const groupLabel = (en: string): string => {
    const path = ribbonGroupLabelResources[en];
    return (path ? resource(d, `\${res.${path}}`) : "") || en;
  };
  const layout = groupItems(group);
  return (
    <Flex vertical
      className="gc-designer-group-dropdown"
      style={{ padding: token.paddingXXS, gap: token.paddingXXS }}
      role="menu"
      aria-label={groupLabel(group.label ?? group.buttonGroupName ?? "")}
    >
      <GroupFlyoutContext.Provider value={true}>
        <div
          className={`gc-designer-group-dropdown-content gc-designer-component-container gc-designer-flex-default${layout.direction === "vertical" ? " gc-designer-component-container-vertical" : ""}${layout.className ? ` ${layout.className}` : ""}`}
          data-direction={layout.direction}
          style={{ gap: token.paddingXXS }}
        >
          {layout.items.map((item, index) => (
            <ConfigNode key={nodeKey(item, index)} node={item} />
          ))}
        </div>
      </GroupFlyoutContext.Provider>
      <Typography.Text className="gc-designer-group-dropdown-title" style={{ paddingInline: token.paddingXXS }}>
        {groupLabel(group.label ?? group.buttonGroupName ?? "")}
      </Typography.Text>
    </Flex>
  );
};
