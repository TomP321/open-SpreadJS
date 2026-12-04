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
  d: Designer,
  node?: ICommandGroup | string,
): ICommandGroup | string | undefined {
  const chart = selectedCharts(d)[0];
  if (!chart || typeof node !== "object" || !node) return node;
  const type = Number(chart.chartType());
  const rows = chartElementMenuRows(type);
  const labelItems = chartElementDataLabelItems(type);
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
      (item as ICommandGroup).type === "separator");
  const keep = (item: ICommandGroup | string): boolean => {
    if (isSeparator(item)) return true;
    const name =
      typeof item === "string"
        ? item
        : String((item as ICommandGroup).command ?? "");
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
  const mapChildren = (group: ICommandGroup): ICommandGroup =>
    Array.isArray(group.children)
      ? {
          ...group,
          children: tidy(group.children as (ICommandGroup | string)[]).map(
            (child) =>
              typeof child === "object" &&
              Array.isArray((child as ICommandGroup).children)
                ? mapChildren(child as ICommandGroup)
                : child,
          ),
        }
      : group;
  return mapChildren(node as ICommandGroup);
}
