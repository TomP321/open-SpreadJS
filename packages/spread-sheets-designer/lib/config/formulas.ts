import type { IButtonGroup, ICommandGroup } from "../types.ts";
import { c, dir, dropdown, g } from "./builders.ts";

const formulaFunctionGroups: ICommandGroup = {
  children: [
    dropdown("formulaAutoSum", [
      c("sum"),
      c("average"),
      c("countNumbers"),
      c("max"),
      c("min"),
    ]),
    c("formulaFinancial"),
    c("logicalFormula"),
    c("formulaText"),
    c("formulaDateTime"),
    c("formulaLookupReference"),
    c("formulaMathTrig"),
    c("moreFunctions"),
  ],
};
export const formulasGroups: IButtonGroup[] = [
  g("Functions", "ribbon-button-insertfunction", {
    commands: [c("insertFunction")],
  }),
  g("Functions Library", "ribbon-thumbnail-functions", formulaFunctionGroups),
  g(
    "Names",
    "ribbon-thumbnail-names",
    { commands: [c("nameManager")] },
    { visibleWhen: "!ReportSheetActive" },
  ),
  g(
    "Formula Auditing",
    "ribbon-thumbnail-formula-auditing",
    {
      direction: "vertical",
      commands: [c("showFormulas"), c("showFormulaEditorPanel")],
    },
    { class: "rb-formula-auditing" },
  ),
  g(
    "Calculation",
    "ribbon-thumbnail-formula-calculation",
    {
      children: [
        dir("horizontal", [
          dropdown("calculationOptionsPanel", [
            c("calculationOptionAutomatic"),
            c("calculationOptionPartial"),
            c("calculationOptionManual"),
          ]),
          dir("vertical", [c("calculateNow"), c("calculateSheet")]),
        ]),
      ],
    },
    { visibleWhen: "!ReportSheetActive", class: "rb-formula-calculation" },
  ),
];
