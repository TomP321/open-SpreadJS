/**
 * Charts feature entry: public classes plus registration into the
 * `GC.Spread.Sheets.Charts` namespace object (before index.ts spreads the
 * enum namespace into the public GC surface).
 */
import { GC } from '../../generated/enums.ts';
import { Chart } from './chart.ts';
import { ChartCollection } from './collection.ts';
import { SeriesCollection } from './series.ts';
import { ColorSchemes, getColor } from './color-schemes.ts';
import { asRecord } from '../../object-access.ts';

export { Chart, ChartCollection, SeriesCollection, ColorSchemes, getColor };

const chartsNamespace = asRecord(GC.Spread.Sheets.Charts);
chartsNamespace.Chart = Chart;
chartsNamespace.ChartCollection = ChartCollection;
chartsNamespace.SeriesCollection = SeriesCollection;
chartsNamespace.ColorSchemes = ColorSchemes;
chartsNamespace.getColor = getColor;
