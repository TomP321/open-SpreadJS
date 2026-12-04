import type { FC } from "react";
import { RibbonCommandMenu } from "../menu-controls/RibbonCommandMenu.tsx";

export const EditingMenu: FC = () => {
  const items = [
    "editingAutoSum",
    "editingFillDown",
    "clear",
    "editingSortFilter",
    "editingFind",
  ];
  return (
    <RibbonCommandMenu nodes={items} />
  );
};
