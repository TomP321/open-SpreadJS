import type { IRibbonPanel } from "../types.ts";
import { pivotContextualTabs } from "../pivot-ribbon.ts";
import { contextualTabs, shapeDesignGroups } from "../contextual-ribbon.ts";
import { homeGroups } from "./home.ts";
import { insertGroups } from "./insert.ts";
import { pageLayoutGroups } from "./page-layout.ts";
import { formulasGroups } from "./formulas.ts";
import { dataGroups } from "./data.ts";
import { reviewGroups } from "./review.ts";
import { viewGroups } from "./view.ts";
import { settingsGroups } from "./settings.ts";

/* Contextual tabs (trial 19.2.5): TASK 74 re-grouped "Shape Format" to the
 * trial's ten groups (Insert Shapes, Shape Styles, Accessibility, Rotate, Group,
 * Align, Arrange, Size, Selection Pane, Format Pane — `shapeDesign` in the
 * trial's config) and added the Table Design / Chart Design / Sparkline tabs;
 * their groups, captions, nesting and command ids were read from the reference
 * product's public ribbon structure (see contextual-ribbon.ts). */
const [tableDesignTab, chartDesignTab, formulaSparklineTab, sparklineTab] =
  contextualTabs;
const shapeDesignTab: IRibbonPanel = {
  id: "shapeDesign",
  text: "Shape Format",
  buttonGroups: shapeDesignGroups,
  contextual: true,
};

export const mainTabs: IRibbonPanel[] = [
  { id: "home", text: "Home", buttonGroups: homeGroups },
  { id: "insert", text: "Insert", buttonGroups: insertGroups },
  { id: "pageLayout", text: "Page Layout", buttonGroups: pageLayoutGroups },
  { id: "formulas", text: "Formulas", buttonGroups: formulasGroups },
  { id: "data", text: "Data", buttonGroups: dataGroups },
  { id: "review", text: "Review", buttonGroups: reviewGroups },
  { id: "view", text: "View", buttonGroups: viewGroups },
  { id: "settings", text: "Settings", buttonGroups: settingsGroups },
  /* Contextual tabs in the trial's ribbon order (TASK 74). */
  tableDesignTab,
  shapeDesignTab,
  chartDesignTab,
  formulaSparklineTab,
  sparklineTab,
  ...pivotContextualTabs,
];
