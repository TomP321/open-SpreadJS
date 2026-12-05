/** Gallery layout per split-button command: outer host size + sections in trial order. */
export interface ChartGallerySection {
  key: string;
  items: string[];
}
export interface ChartGallerySpec {
  width: number;
  height: number;
  sections: ChartGallerySection[];
}

export const chartPreviewGalleries: Record<string, ChartGallerySpec> = {
  columnOrBarChartPreview: {
    width: 226,
    height: 186,
    sections: [
      {
        key: 'columnChartGroup',
        items: [
          'clusteredColumnChart',
          'stackedColumnChart',
          'stackedColumn100Chart',
        ],
      },
      {
        key: 'barChartGroup',
        items: ['clusteredBarChart', 'stackedBarChart', 'stackedBar100Chart'],
      },
    ],
  },
  treeMapOrSunburstChartPreview: {
    width: 82,
    height: 186,
    sections: [
      { key: 'treemapChartGroup', items: ['treemapChart'] },
      { key: 'sunburstChartGroup', items: ['sunburstChart'] },
    ],
  },
  funnelOrStockChartPreview: {
    width: 250,
    height: 430,
    sections: [
      { key: 'waterfallChartGroup', items: ['waterfallChart'] },
      { key: 'funnelChartGroup', items: ['funnelChart'] },
      {
        key: 'stockChartGroup',
        items: [
          'stockHLCChart',
          'stockOHLCChart',
          'stockVHLCChart',
          'stockVOHLCChart',
        ],
      },
      {
        key: 'radarChartGroup',
        items: ['radarChart', 'radarWithMarkersChart', 'filledRadarChart'],
      },
    ],
  },
  lineOrAreaChartPreview: {
    width: 240,
    height: 254,
    sections: [
      {
        key: 'lineChartGroup',
        items: [
          'lineChart',
          'lineStackedChart',
          'lineStacked100Chart',
          'lineMarkersChart',
          'lineMarkersStackedChart',
          'lineMarkersStacked100Chart',
        ],
      },
      {
        key: 'areaChartGroup',
        items: ['areaChart', 'areaStackedChart', 'areaStacked100Chart'],
      },
    ],
  },
  pieOrDoughnutChartPreview: {
    width: 82,
    height: 186,
    sections: [
      { key: 'pieChartGroup', items: ['pieChart'] },
      { key: 'doughnutChartGroup', items: ['doughnutChart'] },
    ],
  },
  comboChartPreview: {
    width: 226,
    height: 98,
    sections: [
      {
        key: 'comboChartGroup',
        items: [
          'comboChartColumnAndLine',
          'comboChartColumnAndArea',
          'comboChartColumnAndLineAxis',
        ],
      },
    ],
  },
  scatterOrBubbleChartPreview: {
    width: 240,
    height: 254,
    sections: [
      {
        key: 'scatterChartGroup',
        items: [
          'scatterChart',
          'scatterSmoothMarkersChart',
          'scatterSmoothChart',
          'scatterStraightMarkersChart',
          'scatterStraightChart',
        ],
      },
      { key: 'bubbleChartGroup', items: ['bubbleChart'] },
    ],
  },
};

export const isChartPreviewGallery = (command: string): boolean =>
  command in chartPreviewGalleries;
