import type { ICommandGroup } from "../types.ts";
import { commandId, dropdown, group } from "./builders.ts";

export const chartPreviews: ICommandGroup[] = [
  dropdown("columnOrBarChartPreview", [
    group("columnChartGroup", [
      commandId("clusteredColumnChart"),
      commandId("stackedColumnChart"),
      commandId("stackedColumn100Chart"),
    ]),
    group("barChartGroup", [
      commandId("clusteredBarChart"),
      commandId("stackedBarChart"),
      commandId("stackedBar100Chart"),
    ]),
  ]),
  dropdown("treeMapOrSunburstChartPreview", [
    group("treemapChartGroup", [commandId("treemapChart")]),
    group("sunburstChartGroup", [commandId("sunburstChart")]),
  ]),
  dropdown("funnelOrStockChartPreview", [
    group("waterfallChartGroup", [commandId("waterfallChart")]),
    group("funnelChartGroup", [commandId("funnelChart")]),
    group("stockChartGroup", [
      commandId("stockHLCChart"),
      commandId("stockOHLCChart"),
      commandId("stockVHLCChart"),
      commandId("stockVOHLCChart"),
    ]),
    group("radarChartGroup", [
      commandId("radarChart"),
      commandId("radarWithMarkersChart"),
      commandId("filledRadarChart"),
    ]),
  ]),
  dropdown("lineOrAreaChartPreview", [
    group("lineChartGroup", [
      commandId("lineChart"),
      commandId("lineStackedChart"),
      commandId("lineStacked100Chart"),
      commandId("lineMarkersChart"),
      commandId("lineMarkersStackedChart"),
      commandId("lineMarkersStacked100Chart"),
    ]),
    group("areaChartGroup", [
      commandId("areaChart"),
      commandId("areaStackedChart"),
      commandId("areaStacked100Chart"),
    ]),
  ]),
  dropdown("pieOrDoughnutChartPreview", [
    group("pieChartGroup", [commandId("pieChart")]),
    group("doughnutChartGroup", [commandId("doughnutChart")]),
  ]),
  dropdown("comboChartPreview", [
    group("comboChartGroup", [
      commandId("comboChartColumnAndLine"),
      commandId("comboChartColumnAndArea"),
      commandId("comboChartColumnAndLineAxis"),
    ]),
  ]),
  dropdown("scatterOrBubbleChartPreview", [
    group("scatterChartGroup", [
      commandId("scatterChart"),
      commandId("scatterSmoothMarkersChart"),
      commandId("scatterSmoothChart"),
      commandId("scatterStraightMarkersChart"),
      commandId("scatterStraightChart"),
    ]),
    group("bubbleChartGroup", [commandId("bubbleChart")]),
  ]),
];
