import type { FC } from "react";
import { useDesigner, useDesignerVersion } from "../../store.ts";
import type { RibbonMenuState } from "../../designer-api.ts";
import { MenuPopup } from "./MenuPopup.tsx";

export const RibbonMenu: FC = () => {
  const d = useDesigner();
  useDesignerVersion();
  const menu = d.openMenu;
  if (!menu) return null;
  // TASK 156 (`.probe/t156/dbg-cf.mjs`): the trial keeps a group flyout open when a control
  // inside it opens its own popup — render the whole open chain, parent first.
  const stack: RibbonMenuState[] = [];
  for (let m: RibbonMenuState | undefined = menu; m; m = m.parent) stack.unshift(m);
  return (
    <>
      {stack.map((m) => (
        <MenuPopup key={m.nonce} menu={m} isLeaf={m === menu} />
      ))}
    </>
  );
};
