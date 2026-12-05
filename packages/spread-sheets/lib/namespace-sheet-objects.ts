import {
  FloatingObject,
  FloatingObjectCollection,
  Picture,
} from './features/floating-objects.ts';
import {
  CameraShape,
  ConnectorShape,
  FormControlShape,
  GroupShape,
  PictureShape,
  Shape,
  ShapeBase,
  ShapeCollection,
  ShapeStyle,
} from './features/shapes.ts';
import {
  Sparkline,
  SparklineGroup,
  SparklineSetting,
} from './features/sparklines.ts';
import {
  AreaSparkline,
  BoxPlotSparkline,
  BulletSparkline,
  CascadeSparkline,
  ColumnSparkline,
  GaugeKPISparkline,
  HBarSparkline,
  HistogramSparkline,
  ImageSparkline,
  LineSparkline,
  LollipopVariSparkline,
  MonthSparkline,
  ParetoSparkline,
  PieSparkline,
  ProgressSparkline,
  RangeBlockSparkline,
  ScatterSparkline,
  SparklineEx,
  SpreadSparkline,
  StackedSparkline,
  VariSparkline,
  VBarSparkline,
  WinlossSparkline,
  YearSparkline,
} from './features/sparkline-ex.ts';
import { Barcode as BarcodeNamespace } from './features/barcode-ex.ts';
import { ContextMenu, MenuView } from './features/context-menu.ts';
import {
  TouchToolStrip,
  TouchToolStripItem,
  TouchToolStripSeparator,
} from './touch.ts';
import { GC as Enums } from './generated/enums.ts';
import { Chart, ChartCollection, getColor } from './features/charts.ts';
import {
  DataChart,
  DataChartManager,
  DataChartConfigPanel,
} from './datacharts/index.ts';

export function sheetObjects() {
  return {
    Barcode: BarcodeNamespace,
    FloatingObjects: { FloatingObject, FloatingObjectCollection, Picture },
    Charts: { ...Enums.Spread.Sheets.Charts, Chart, ChartCollection, getColor },
    DataCharts: {
      ...Enums.Spread.Sheets.DataCharts,
      DataChart,
      DataChartManager,
      DataChartConfigPanel,
    },
    Shapes: {
      ...Enums.Spread.Sheets.Shapes,
      CameraShape,
      ConnectorShape,
      FormControlShape,
      GroupShape,
      Picture,
      PictureShape,
      Shape,
      ShapeBase,
      ShapeCollection,
      ShapeStyle,
    },
    Sparklines: {
      ...Enums.Spread.Sheets.Sparklines,
      AreaSparkline,
      BoxPlotSparkline,
      BulletSparkline,
      CascadeSparkline,
      ColumnSparkline,
      GaugeKPISparkline,
      HBarSparkline,
      HistogramSparkline,
      ImageSparkline,
      LineSparkline,
      LollipopVariSparkline,
      MonthSparkline,
      ParetoSparkline,
      PieSparkline,
      ProgressSparkline,
      RangeBlockSparkline,
      ScatterSparkline,
      Sparkline,
      SparklineEx,
      SparklineGroup,
      SparklineSetting,
      SpreadSparkline,
      StackedSparkline,
      VBarSparkline,
      VariSparkline,
      WinlossSparkline,
      YearSparkline,
    },
    ContextMenu: { ContextMenu, MenuView },
    Touch: { TouchToolStrip, TouchToolStripItem, TouchToolStripSeparator },
  };
}
