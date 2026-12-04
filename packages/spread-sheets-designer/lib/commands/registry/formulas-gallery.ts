import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

/* Ribbon galleries: the trial's own function lists (see function-library.ts). */
export function createFormulasGallerySpecs(
  ribbonFunctions: (category: string) => string[],
  moreFunctionCategories: { command: string; category: string; label: string }[],
): Record<string, Spec> {
  const functionList = (category: string): { text: string; value: string }[] =>
    ribbonFunctions(category).map((name) => ({ text: name, value: name }));
  return {
    insertFunction: {
      text: rc("insertFunction"),
      title: rc("insertFunction"),
      iconClass: "ribbon-button-insertfunction",
      bigButton: true,
      maxWidth: 70,
    },
    formulaAutoSum: {
      text: rc("formulaAutoSum"),
      title: rc("formulaAutoSum"),
      iconClass: "ribbon-button-autosum",
      bigButton: true,
      dropdownMaxWidth: 160,
    },
    formulaFinancial: {
      text: rc("formulaFinancial"),
      title: rc("formulaFinancial"),
      type: "dropdown",
      iconClass: "ribbon-button-financialfunction",
      bigButton: true,
      dropdownList: functionList("Financial"),
    },
    logicalFormula: {
      text: rc("logicalFormula"),
      title: rc("logicalFormula"),
      type: "dropdown",
      iconClass: "ribbon-button-logicalfunction",
      bigButton: true,
      dropdownList: functionList("Logical"),
    },
    formulaText: {
      text: rc("formulaText"),
      title: rc("formulaText"),
      type: "dropdown",
      iconClass: "ribbon-button-textfunction",
      bigButton: true,
      dropdownList: functionList("Text"),
    },
    formulaDateTime: {
      text: rc("formulaDateTime"),
      title: rc("formulaDateTime"),
      type: "dropdown",
      iconClass: "ribbon-button-datetimefunction",
      bigButton: true,
      dropdownList: functionList("Date and Time"),
    },
    formulaLookupReference: {
      text: rc("formulaLookupReference"),
      title: rc("formulaLookupReference"),
      type: "dropdown",
      iconClass: "ribbon-button-lookupreferencefunction",
      bigButton: true,
      dropdownList: functionList("Lookup and Reference"),
    },
    formulaMathTrig: {
      text: rc("formulaMathTrig"),
      title: rc("formulaMathTrig"),
      type: "dropdown",
      iconClass: "ribbon-button-mathtrigfunction",
      bigButton: true,
      dropdownList: functionList("Math and Trigonometry"),
    },
    ...(Object.fromEntries(
      moreFunctionCategories.map((entry) => [
        entry.command,
        {
          text: entry.label,
          title: entry.label,
          type: "dropdown" as const,
          iconClass: "ribbon-button-insertfunction",
          bigButton: true,
          dropdownList: functionList(entry.category),
        },
      ]),
    ) as Record<string, Spec>),
    moreFunctions: {
      text: rc("moreFunctions"),
      title: rc("moreFunctions"),
      type: "dropdown",
      iconClass: "ribbon-button-morefunction",
      bigButton: true,
      // TASK 153 (DPR3 pair): the trial's "More Functions..." dropdown is text-only (no leading glyphs).
      dropdownList: moreFunctionCategories.map((entry) => ({
        text: entry.label,
        value: entry.category,
      })),
    },
  };
}
