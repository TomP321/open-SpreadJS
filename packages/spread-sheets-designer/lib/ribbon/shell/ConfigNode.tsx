import type { FC } from "react";
import { useDesigner } from "../../store.ts";
import type { ICommandGroup } from "../../types.ts";
import { commandOf, resource } from "../../app-helpers.ts";
import { Typography } from "antd";
import { DropdownControl } from "../dropdown-controls/DropdownControl.tsx";
import { ShapeStylesMoreSpinner } from "../dropdown-controls/ShapeStylesMoreSpinner.tsx";
import { ShapeStyleTileControl } from "../direct-controls/ShapeStyleTileControl.tsx";
import { CommandControl } from "./CommandControl.tsx";
import { nodeKey } from "./group-model.ts";

/* Shape Styles quick tiles (TASK 55): the trial shows seven large "Abc" tiles in one row,
 * followed by a two-arrow spinner that opens the whole quick-style gallery. */
const SHAPE_STYLE_RE = /^shapeStyle[1-7]$/;

interface ConfigNodeProps {
  node: ICommandGroup | string;
  rootLevel?: boolean;
}

export const ConfigNode: FC<ConfigNodeProps> = ({
  node,
  rootLevel,
}) => {
  const d = useDesigner();
  if (typeof node === "string") {
    if (node === "separator")
      return rootLevel ? (
        <div className="gc-designer-ribbon-separator" />
      ) : (
        <div className="gc-designer-component-separator-vertical" />
      );
    if (SHAPE_STYLE_RE.test(node)) return <ShapeStyleTileControl name={node} />;
    if (node === "shapeStylesMore") return <ShapeStylesMoreSpinner />;
    return <CommandControl name={node} />;
  }
  if (node.type === "separator") {
    const compact = !rootLevel || !!node.className?.startsWith("rb-sep");
    return compact ? (
      <div
        className={`gc-designer-component-separator-vertical${node.className ? ` ${node.className}` : ""}`}
      />
    ) : (
      <div
        className={`gc-designer-ribbon-separator${node.className ? ` ${node.className}` : ""}`}
      />
    );
  }
  const commandName =
    typeof node.command === "string" ? node.command : undefined;
  if (commandName === "shapeStylesMore") return <ShapeStylesMoreSpinner />;
  if (node.command && typeof node.command === "object") {
    return (
      <Typography.Text strong>
        {resource(d, node.command.title ?? node.command.commandName ?? "")}
      </Typography.Text>
    );
  }
  if (node.children || node.commands) {
    if (commandName) {
      const cmd = commandOf(d, commandName);
      if (cmd?.type === "comboBox" || cmd?.type === "editableSelect")
        return <CommandControl name={commandName} />;
      return <DropdownControl name={commandName} node={node} />;
    }
    return (
      <div
        className={`gc-designer-component-container gc-designer-flex-default${node.direction === "vertical" ? " gc-designer-component-container-vertical" : ""}${node.className ? ` ${node.className}` : ""}`}
        data-direction={node.direction ?? "row"}
      >
        {(node.children ?? node.commands ?? []).map((child, index) => (
          <ConfigNode key={nodeKey(child, index)} node={child} />
        ))}
      </div>
    );
  }
  if (commandName) return <CommandControl name={commandName} />;
  return null;
};
