import type { FC } from 'react';
import { useDesigner, useDesignerVersion } from '../../store.ts';
import type { RibbonMenuState } from '../../designer-api.ts';
import { MenuPopup } from './MenuPopup.tsx';

export const RibbonMenu: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  const menu = designer.openMenu;
  if (!menu) return null;
  // TASK 156 (`.probe/t156/dbg-cf.mjs`): the trial keeps a group flyout open when a control
  // inside it opens its own popup — render the whole open chain, parent first.
  const stack: RibbonMenuState[] = [];
  for (
    let popup: RibbonMenuState | undefined = menu;
    popup;
    popup = popup.parent
  )
    stack.unshift(popup);
  return (
    <>
      {stack.map((popup) => (
        <MenuPopup key={popup.nonce} menu={popup} isLeaf={popup === menu} />
      ))}
    </>
  );
};
