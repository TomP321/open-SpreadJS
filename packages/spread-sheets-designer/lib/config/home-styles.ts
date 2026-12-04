import type { IButtonGroup } from "../types.ts";
import { c, dropdown } from "./builders.ts";
import { conditionalFormatMenu } from "./conditional-format.ts";

export const stylesGroup: IButtonGroup = {
  label: "Styles",
  thumbnailClass: "ribbon-thumbnail-styles",
  thumbnailGroupId: "ribbon-thumbnail-styles",
  commandGroup: {
    children: [
      conditionalFormatMenu,
      dropdown(
        "formatTable2",
        [
          c("formatTableListContent"),
          c("separator"),
          c("newTableStyle"),
          c("clearTableStyle"),
        ],
        { keyTip: "T", dropdownMaxWidth: 510 },
      ),
      dropdown(
        "cellStyles",
        [
          c("cellStylesListContent"),
          c("separator"),
          c("newCellStyle"),
          c("separator"),
          c("manageCellState"),
        ],
        { dropdownMaxWidth: 634 },
      ),
      dropdown("namedCellTemplates", [c("namedCellTemplatesListContent")], {
        dropdownMaxWidth: 634,
      }),
      dropdown("cellEditors", [
        dropdown("cellType", [
          c("ribbonButtonButtonCellType"),
          c("checkboxCellType"),
          c("comboBoxCellType"),
          c("fileUploadCellType"),
          c("hyperlinkCellType"),
          c("rangeTemplateCellType"),
          c("dataObjectCellType"),
          c("separator"),
          c("diagonalCellType"),
          c("checkboxListCellType"),
          c("radioListCellType"),
          c("buttonListCellType"),
          c("separator"),
          c("clearCellType"),
        ]),
        dropdown("cellDropdowns", [
          c("calculatorCellType"),
          c("colorPickerCellType"),
          c("dateTimePickerCellType"),
          c("listCellType"),
          c("monthPickerCellType"),
          c("sliderCellType"),
          c("timePickerCellType"),
          c("workflowList"),
          c("multiColumnPicker"),
          c("separator"),
          c("clearCellDropdown"),
        ]),
      ]),
    ],
  },
};
