import type { FC } from "react";
import { useDesigner } from "../../store.ts";
import type { IRibbonPanel } from "../../types.ts";
import { resource } from "../../app-helpers.ts";
import { Button, Tooltip } from "antd";
import { ToolbarGroup } from "./ToolbarGroup.tsx";

/* Toolbar mode ----------------------------------------------------------- */

interface ToolbarPanelProps {
  panel: IRibbonPanel;
}

export const ToolbarPanel: FC<ToolbarPanelProps> = ({
  panel,
}) => {
  const d = useDesigner();
  return (
    <>
      {panel.buttonGroups.map((group, index) => (
        <ToolbarGroup key={index} group={group} />
      ))}
      <Tooltip title={resource(d, "${res.ribbon.menus.moreOptions}") || "More Options"}>
        <Button type="text" size="small" className="gc-designer-ribbon-toolbar-overflow"
          aria-label={resource(d, "${res.ribbon.menus.moreOptions}") || "More Options"} tabIndex={-1}>
          ⋯
        </Button>
      </Tooltip>
    </>
  );
};
