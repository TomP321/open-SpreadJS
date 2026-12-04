import type { ICommandGroup } from "../types.ts";
import { c, dropdown, group } from "./builders.ts";

export const chartPreviews: ICommandGroup[] = [
  dropdown("columnOrBarChartPreview", [
    group("columnChartGroup", [
      c("clusteredColumnChart"),
      c("stackedColumnChart"),
      c("stackedColumn100Chart"),
    ]),
    group("barChartGroup", [
      c("clusteredBarChart"),
      c("stackedBarChart"),
      c("stackedBar100Chart"),
    ]),
  ]),
  dropdown("treeMapOrSunburstChartPreview", [
    group("treemapChartGroup", [c("treemapChart")]),
    group("sunburstChartGroup", [c("sunburstChart")]),
  ]),
  dropdown("funnelOrStockChartPreview", [
    group("waterfallChartGroup", [c("waterfallChart")]),
    group("funnelChartGroup", [c("funnelChart")]),
    group("stockChartGroup", [
      c("stockHLCChart"),
      c("stockOHLCChart"),
      c("stockVHLCChart"),
      c("stockVOHLCChart"),
    ]),
    group("radarChartGroup", [
      c("radarChart"),
      c("radarWithMarkersChart"),
      c("filledRadarChart"),
    ]),
  ]),
  dropdown("lineOrAreaChartPreview", [
    group("lineChartGroup", [
      c("lineChart"),
      c("lineStackedChart"),
      c("lineStacked100Chart"),
      c("lineMarkersChart"),
      c("lineMarkersStackedChart"),
      c("lineMarkersStacked100Chart"),
    ]),
    group("areaChartGroup", [
      c("areaChart"),
      c("areaStackedChart"),
      c("areaStacked100Chart"),
    ]),
  ]),
  dropdown("pieOrDoughnutChartPreview", [
    group("pieChartGroup", [c("pieChart")]),
    group("doughnutChartGroup", [c("doughnutChart")]),
  ]),
  dropdown("comboChartPreview", [
    group("comboChartGroup", [
      c("comboChartColumnAndLine"),
      c("comboChartColumnAndArea"),
      c("comboChartColumnAndLineAxis"),
    ]),
  ]),
  dropdown("scatterOrBubbleChartPreview", [
    group("scatterChartGroup", [
      c("scatterChart"),
      c("scatterSmoothMarkersChart"),
      c("scatterSmoothChart"),
      c("scatterStraightMarkersChart"),
      c("scatterStraightChart"),
    ]),
    group("bubbleChartGroup", [c("bubbleChart")]),
  ]),
];
