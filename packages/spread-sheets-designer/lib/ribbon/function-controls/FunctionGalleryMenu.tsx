import { Flex, Menu, theme } from 'antd';
import { useState, type FC, type Ref } from 'react';
import { useDesigner } from '../../store.ts';
import {
  functionCategoryDisplay,
  functionGalleryCategories,
} from '../../function-library.ts';
import { resource } from '../../app-helpers.ts';
import { useRibbonThemeStyle } from '../shell/useRibbonThemeStyle.ts';
import {
  functionMenuItems,
  moreFunctionMenuItems,
} from './function-menu-items.tsx';

interface FunctionGalleryMenuProps {
  command: string;
  left: number;
  top: number;
  hostRef: Ref<HTMLDivElement>;
}

/** Retain the ribbon's popup ownership while delegating navigation and submenus to Ant Design. */
export const FunctionGalleryMenu: FC<FunctionGalleryMenuProps> = ({
  command,
  left,
  top,
  hostRef,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const surface = useRibbonThemeStyle();
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const more = command === 'moreFunctions';
  const category = functionGalleryCategories[command];
  if (!more && !category) return null;
  const host = designer.host.getBoundingClientRect();
  const maxWidth =
    host.width > 0
      ? Math.max(token.controlHeight, host.width - token.paddingSM)
      : '90vw';
  const maxHeight =
    host.height > 0
      ? Math.max(token.controlHeight, host.height - top - token.paddingSM)
      : token.controlHeight * 12;
  const items = more
    ? moreFunctionMenuItems(
        designer,
        { maxHeight, maxWidth, overflowY: 'auto', zIndex: 10001 },
        (categoryKey) => setOpenKeys([categoryKey]),
      )
    : functionMenuItems(command, category);
  const title = more
    ? resource(designer, '${res.ribbon.menus.moreFunctions}') ||
      'More Functions'
    : functionCategoryDisplay(designer.resources, category);
  return (
    <Flex
      vertical
      ref={hostRef}
      className="gc-designer-ribbon-dropdown os-ribbon-function-menu"
      onKeyDownCapture={(event) => {
        // The ribbon closes the whole gallery on Escape, even inside an Ant Design submenu.
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        designer.openMenu = null;
        designer.invalidate();
      }}
      style={{
        ...surface,
        left,
        top,
        zIndex: 10000,
        minWidth: 0,
        width: 'max-content',
        maxWidth,
        maxHeight: 'none',
        overflow: 'visible',
        padding: token.paddingXXS,
        borderRadius: token.borderRadiusLG,
        background: token.colorBgElevated,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowSecondary,
      }}
    >
      <Menu
        mode="vertical"
        selectable={false}
        aria-label={title}
        items={items}
        getPopupContainer={(trigger) =>
          trigger.closest<HTMLElement>('.os-ribbon-function-menu') ?? trigger
        }
        openKeys={openKeys}
        onOpenChange={setOpenKeys}
        subMenuOpenDelay={0}
        subMenuCloseDelay={0.1}
        style={{
          borderInlineEnd: 0,
          maxHeight: more ? undefined : maxHeight,
          overflowY: more ? undefined : 'auto',
        }}
        onClick={({ key }) => {
          designer.openMenu = null;
          designer.openFunctionArguments(key);
          designer.invalidate();
        }}
      />
    </Flex>
  );
};
