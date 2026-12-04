import type { DesignerApi as Designer } from "../../designer-api.ts";
import type { ICommandGroup } from "../../types.ts";
import { selectedCharts } from "../../contextual-actions.ts";
import { chartElementDataLabelItems, chartElementMenuRows, chartHasSecondaryAxis } from "../../contextual-ribbon.ts";

/**
 * TASK 116: the trial prunes the "Add Chart Element" flyout to what the SELECTED chart can
 * actually use (measured type-by-type on `?side=official`: a pie chart offers only Chart
 * Title / Data Labels / Legend, a radar chart drops Axis Titles, Error Bars and Trendline,
 * the funnel/waterfall family drops Error Bars and Trendline, the Data Labels positions
 * change per family, and the Secondary-axis rows only appear on a chart that has a
 * secondary axis). Our config keeps the full command tree (so every trial command name is
 * registered); the flyout is filtered here at render time.
 */
export function pruneAddChartElementMenu(
  designer: Designer,
  node?: ICommandGroup | string,
): ICommandGroup | string | undefined {
  const chart = selectedCharts(designer)[0];
  if (!chart || typeof node !== "object" || !node) return node;
  const chartType = Number(chart.chartType());
  const rows = chartElementMenuRows(chartType);
  const labelItems = chartElementDataLabelItems(chartType);
  const secondary = chartHasSecondaryAxis(chart);
  const rowOf = (name: string): string => {
    if (name.startsWith("axisTitles")) return "axisTitles";
    if (name.startsWith("axes")) return "axes";
    if (name.startsWith("chartTitle")) return "chartTitle";
    if (name.startsWith("errorBar")) return "errorBars";
    if (name.startsWith("gridLines")) return "gridLines";
    if (name.startsWith("dataLabel")) return "dataLabels";
    if (name.startsWith("legend")) return "legend";
    if (name.startsWith("trendline")) return "trendline";
    return name;
  };
  const isSeparator = (item: ICommandGroup | string): boolean =>
    item === "separator" ||
    (typeof item === "object" &&
      !!item &&
      item.type === "separator");
  const keep = (item: ICommandGroup | string): boolean => {
    if (isSeparator(item)) return true;
    const name =
      typeof item === "string"
        ? item
        : String(item.command ?? "");
    if (/Secondary/.test(name)) return secondary;
    const row = rowOf(name);
    if (!rows.includes(row)) return false;
    if (
      row === "dataLabels" &&
      ![
        "dataLabels",
        "dataLabelsNone",
        "dataLabelsMoreDataLabelsOption",
      ].includes(name) &&
      !labelItems.includes(name)
    )
      return false;
    return true;
  };
  const tidy = (
    items: (ICommandGroup | string)[],
  ): (ICommandGroup | string)[] => {
    const kept = items.filter(keep);
    while (kept.length && isSeparator(kept[0])) kept.shift();
    while (kept.length && isSeparator(kept[kept.length - 1])) kept.pop();
    return kept.filter(
      (item, index) =>
        !isSeparator(item) || index === 0 || !isSeparator(kept[index - 1]),
    );
  };
  const mapChildren = (group: ICommandGroup): ICommandGroup => {
    if (!Array.isArray(group.children)) return group;
    return {
      ...group,
      children: tidy(group.children).map(
        (child) =>
          typeof child === "object" &&
          Array.isArray(child.children)
            ? mapChildren(child)
            : child,
      ),
    };
  };
  return mapChildren(node);
}
