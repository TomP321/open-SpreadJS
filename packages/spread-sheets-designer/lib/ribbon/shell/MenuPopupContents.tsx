import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { RibbonMenuState } from '../../designer-api.ts';
import type { ICommand, ICommandGroup } from '../../types.ts';
import {
  FormControlGalleryMenu,
  ShapeGalleryMenu,
  SparklineGalleryMenu,
} from '../../insert-ui.tsx';
import { ColorMenu } from '../color-controls/ColorMenu.tsx';
import { ComboMenu } from '../combo-controls/ComboMenu.tsx';
import { TableGallery } from '../style-controls/TableGallery.tsx';
import { CellStylesGallery } from '../style-controls/CellStylesGallery.tsx';
import {
  PivotStyleGalleryMenu,
  ThemeGalleryMenu,
} from '../theme-galleries.tsx';
import {
  ChartPreviewGallery,
  isChartPreviewGallery,
} from '../chart-galleries.tsx';
import {
  ChangeColorsGallery,
  ChartStyleGallery,
  QuickLayoutGallery,
} from '../chart-design-galleries.tsx';
import { ListDropdownMenu } from '../menu-controls/ListDropdownMenu.tsx';
import { PasteGalleryMenu } from '../paste-controls/PasteGalleryMenu.tsx';
import { ShapeSizeMenu } from '../shape-controls/ShapeSizeMenu.tsx';
import { ShapeStylesMoreMenu } from '../shape-controls/ShapeStylesMoreMenu.tsx';
import { PaperSizeMenu } from '../page-controls/PaperSizeMenu.tsx';
import { MarginsMenu } from '../page-controls/MarginsMenu.tsx';
import { ConditionalFormattingFlyout } from '../conditional-controls/ConditionalFormattingFlyout.tsx';
import { NamedCellTemplatesMenu } from '../named-template-controls/NamedCellTemplatesMenu.tsx';
import { GroupMenu } from './GroupMenu.tsx';
import { EditingMenu } from './EditingMenu.tsx';
import { MenuList } from './MenuList.tsx';
import { pruneAddChartElementMenu } from './prune-add-chart-element-menu.ts';

/** Dropdowns whose items the trial renders flush-left with no icon column (TASK 51). */
const TEXT_ONLY_ICONS_MENUS = new Set([
  'breaks',
  'whatIfAnalysis',
  'viewportFreezePanes',
]);

interface MenuPopupContentsProps {
  menu: RibbonMenuState;
  node?: ICommandGroup | string;
  command?: ICommand;
  isGallery: boolean;
  isColor: boolean;
  isCombo: boolean;
}
export const MenuPopupContents: FC<MenuPopupContentsProps> = ({
  menu,
  node,
  command,
  isGallery,
  isColor,
  isCombo,
}) => {
  const designer = useDesigner();
  if (menu.command.startsWith('group:'))
    return <GroupMenu command={menu.command} />;
  if (menu.command === 'ribbonGroupEditing') return <EditingMenu />;
  if (isChartPreviewGallery(menu.command))
    return <ChartPreviewGallery command={menu.command} />;

  switch (menu.command) {
    case 'insertShape':
    case 'shapeFormatInsertShapes':
      return <ShapeGalleryMenu />;
    case 'shapeSize':
      return <ShapeSizeMenu />;
    case 'sparklineGallery':
      return <SparklineGalleryMenu />;
    case 'pivotTableStyle':
      return <PivotStyleGalleryMenu />;
    case 'quickLayout':
    case 'quickLayoutListContent':
      return <QuickLayoutGallery />;
    case 'changeColors':
      return <ChangeColorsGallery />;
    case 'chartStyle':
      return <ChartStyleGallery />;
    case 'insertFormControlShape':
      return <FormControlGalleryMenu />;
    case 'ThemeSetting':
    case 'ThemeColors':
    case 'ThemeFonts':
      return <ThemeGalleryMenu command={menu.command} />;
    case 'namedCellTemplates':
      return <NamedCellTemplatesMenu />;
  }
  if (isGallery && menu.command === 'formatTable2') return <TableGallery />;
  if (isGallery) return <CellStylesGallery />;
  if (isColor) return <ColorMenu command={menu.command} />;
  if (isCombo) return <ComboMenu command={menu.command} />;
  switch (menu.command) {
    case 'dataBar':
    case 'colorScalesList':
    case 'iconSetList':
      return <ConditionalFormattingFlyout command={menu.command} />;
    case 'addChartElement':
      return (
        <MenuList
          node={pruneAddChartElementMenu(designer, node)}
          command={command}
        />
      );
  }
  if (Array.isArray(command?.dropdownList) && command.dropdownList.length)
    return <ListDropdownMenu command={menu.command} />;
  switch (menu.command) {
    case 'pasteAll':
      return <PasteGalleryMenu node={node} />;
    case 'shapeStylesMore':
      return <ShapeStylesMoreMenu />;
    case 'margins':
      return <MarginsMenu />;
    case 'paperSize':
      return <PaperSizeMenu />;
    default:
      return (
        <MenuList
          node={node}
          command={command}
          textOnly={TEXT_ONLY_ICONS_MENUS.has(menu.command)}
        />
      );
  }
};
