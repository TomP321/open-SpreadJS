import type { FC } from "react";
import type { IButtonGroup } from "../../types.ts";
import { ClassicGroup } from "./ClassicGroup.tsx";
import { CollapsedGroup } from "./CollapsedGroup.tsx";

interface ClassicPanelGroupProps {
  group: IButtonGroup;
  panelId: string;
  collapsed: boolean;
  folded: IButtonGroup[];
}

export const ClassicPanelGroup: FC<ClassicPanelGroupProps> = ({ group, panelId, collapsed, folded }) => {
  if (!collapsed) return <ClassicGroup group={group} />;
  const sameThumbnail = folded.filter(
    (candidate) =>
      candidate.thumbnailClass &&
      candidate.thumbnailClass === group.thumbnailClass,
  );
  const suffix =
    sameThumbnail.length > 1
      ? `-${sameThumbnail.indexOf(group) + 1}`
      : "";
  return <CollapsedGroup group={group} panelId={panelId} suffix={suffix} />;
};
