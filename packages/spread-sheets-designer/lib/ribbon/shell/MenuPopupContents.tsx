import type { FC } from "react";
import { useDesigner } from "../../store.ts";
import type { RibbonMenuState } from "../../designer-api.ts";
import type { ICommand, ICommandGroup } from "../../types.ts";
import { FormControlGalleryMenu, ShapeGalleryMenu, SparklineGalleryMenu } from "../../insert-ui.tsx";
import { ColorMenu } from "../color-controls/ColorMenu.tsx";
import { ComboMenu } from "../combo-controls/ComboMenu.tsx";
import { TableGallery } from "../style-controls/TableGallery.tsx";
import { CellStylesGallery } from "../style-controls/CellStylesGallery.tsx";
import { PivotStyleGalleryMenu, ThemeGalleryMenu } from "../theme-galleries.tsx";
import { ChartPreviewGallery, isChartPreviewGallery } from "../chart-galleries.tsx";
import { ChangeColorsGallery, ChartStyleGallery, QuickLayoutGallery } from "../chart-design-galleries.tsx";
import { ListDropdownMenu } from "../menu-controls/ListDropdownMenu.tsx";
import { PasteGalleryMenu } from "../paste-controls/PasteGalleryMenu.tsx";
import { ShapeSizeMenu } from "../shape-controls/ShapeSizeMenu.tsx";
import { ShapeStylesMoreMenu } from "../shape-controls/ShapeStylesMoreMenu.tsx";
import { PaperSizeMenu } from "../page-controls/PaperSizeMenu.tsx";
import { MarginsMenu } from "../page-controls/MarginsMenu.tsx";
import { ConditionalFormattingFlyout } from "../conditional-controls/ConditionalFormattingFlyout.tsx";
import { NamedCellTemplatesMenu } from "../named-template-controls/NamedCellTemplatesMenu.tsx";
import { GroupMenu } from "./GroupMenu.tsx";
import { EditingMenu } from "./EditingMenu.tsx";
import { MenuList } from "./MenuList.tsx";
import { pruneAddChartElementMenu } from "./prune-add-chart-element-menu.ts";

/** Dropdowns whose items the trial renders flush-left with no icon column (TASK 51). */
const TEXT_ONLY_ICONS_MENUS = new Set([
  "breaks",
  "whatIfAnalysis",
  "viewportFreezePanes",
]);

interface MenuPopupContentsProps {
  menu: RibbonMenuState;
  node?: ICommandGroup | string;
  command?: ICommand;
  isGallery: boolean;
  isColor: boolean;
  isCombo: boolean;
}
export const MenuPopupContents: FC<MenuPopupContentsProps> = ({ menu, node, command, isGallery, isColor, isCombo }) => {
  const d = useDesigner();
  return (
      menu.command.startsWith("group:") ? (
        <GroupMenu command={menu.command} />
      ) : menu.command === "ribbonGroupEditing" ? (
        <EditingMenu />
      ) : isChartPreviewGallery(menu.command) ? (
        <ChartPreviewGallery command={menu.command} />
      ) : menu.command === "insertShape" ||
        menu.command === "shapeFormatInsertShapes" ? (
        <ShapeGalleryMenu />
      ) : menu.command === "shapeSize" ? (
        <ShapeSizeMenu />
      ) : menu.command === "sparklineGallery" ? (
        <SparklineGalleryMenu />
      ) : menu.command === "pivotTableStyle" ? (
        <PivotStyleGalleryMenu />
      ) : menu.command === "quickLayout" ||
        menu.command === "quickLayoutListContent" ? (
        <QuickLayoutGallery />
      ) : menu.command === "changeColors" ? (
        <ChangeColorsGallery />
      ) : menu.command === "chartStyle" ? (
        <ChartStyleGallery />
      ) : menu.command === "insertFormControlShape" ? (
        <FormControlGalleryMenu />
      ) : menu.command === "ThemeSetting" ||
        menu.command === "ThemeColors" ||
        menu.command === "ThemeFonts" ? (
        <ThemeGalleryMenu command={menu.command} />
      ) : menu.command === "namedCellTemplates" ? (
        <NamedCellTemplatesMenu />
      ) : isGallery && menu.command === "formatTable2" ? (
        <TableGallery />
      ) : isGallery ? (
        <CellStylesGallery />
      ) : isColor ? (
        <ColorMenu command={menu.command} />
      ) : isCombo ? (
        <ComboMenu command={menu.command} />
      ) : menu.command === "dataBar" ||
        menu.command === "colorScalesList" ||
        menu.command === "iconSetList" ? (
        <ConditionalFormattingFlyout command={menu.command} />
      ) : menu.command === "addChartElement" ? (
        <MenuList
          node={pruneAddChartElementMenu(d, node)}
          command={command}
        />
      ) : Array.isArray(command?.dropdownList) &&
        command.dropdownList.length ? (
        <ListDropdownMenu command={menu.command} />
      ) : menu.command === "pasteAll" ? (
        <PasteGalleryMenu node={node} />
      ) : menu.command === "shapeStylesMore" ? (
        <ShapeStylesMoreMenu />
      ) : menu.command === "margins" ? (
        <MarginsMenu />
      ) : menu.command === "paperSize" ? (
        <PaperSizeMenu />
      ) : (
        <MenuList
          node={node}
          command={command}
          textOnly={TEXT_ONLY_ICONS_MENUS.has(menu.command)}
        />
      )
  );
};
