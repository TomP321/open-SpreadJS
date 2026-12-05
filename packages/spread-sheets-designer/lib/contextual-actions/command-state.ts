import { selectedShapes } from '../commands/insert.ts';
import { activeSheet } from '../commands/actions.ts';
import { shapesOf } from '../core-internals.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { CommandState } from '../types.ts';
import { chartTitleRemoved } from './chart-model.ts';
import { hasSelectedChart, selectedCharts } from './chart-selection.ts';
import { isContextualCommand } from './execute.ts';
import {
  activeSparkline,
  hasActiveFormulaSparkline,
  hasActiveSparkline,
  selectedSparklines,
} from './spark-selection.ts';
import { sparklineShowFlags, sparklineTypeCommands } from './spark-settings.ts';
import { pointsOf, weightDisplayText } from './spark-weight.ts';
import { isDataTable } from './table-binding.ts';
import { tableFlag, tableStyleFlags } from './table-flags.ts';
import { activeTable, hasActiveTable } from './table-selection.ts';

/** Enablement of the contextual commands (undefined = not a contextual command). */
export function contextualCommandEnabled(
  d: Designer,
  name: string,
): boolean | undefined {
  if (!isContextualCommand(name)) return undefined;
  if (name === 'formulaSparklineSetting') return hasActiveFormulaSparkline(d);
  if (name === 'FormatPane')
    return hasSelectedChart(d) || hasActiveTable(d) || d.hasSelectedShapes();
  if (
    /^(tableName|resizeTable|convertToRange|tableBindingSource|tableStyle|tableAllow)/.test(
      name,
    )
  )
    return hasActiveTable(d);
  if (name === 'ConvertToDataTable') return hasActiveTable(d);
  if (name === 'ConvertFromDataTable') return hasActiveTable(d);
  if (
    /^(quickLayout|changeColors|chartStyle|switchRowColumn|selectData|changeChartType|moveChart|chartAltText|addChartElement|axes|axisTitles|chartTitle|gridLines|dataLabel|legend|trendline|errorBar)/.test(
      name,
    )
  )
    return hasSelectedChart(d);
  if (
    /^(sparklineGroup|sparklineUnGroup|clearSparkline|clearSelected)/.test(name)
  ) {
    const sparks = selectedSparklines(d);
    if (name === 'sparklineGroup') return sparks.length > 1;
    if (name === 'sparklineUnGroup')
      return sparks.some((spark) => (spark.group()?.count?.() ?? 1) > 1);
    return sparks.length > 0;
  }
  if (
    /^(lineSparkline|columnSparkline|winLossSparkline|show|sparklineColor|sparklineMarkerColor|sparklineWeight)/.test(
      name,
    )
  )
    return hasActiveSparkline(d);
  /* Alt Text, the Align list, Snap and Size also open for a selected chart (its Align/Distribute entries stay disabled, as in the reference); the other shape commands need a shape. */
  if (/^(shapeAltText|shapeCommandAlign|shapeSnapTo|shapeSize)/.test(name))
    return d.hasSelectedShapes() || hasSelectedChart(d);
  if (name === 'shapeCommandGroup') return d.selectedShapeCount() >= 2;
  /* Bring Forward / Send Backward need something to reorder against: another shape on the sheet. */
  if (/^(bringShape|sendShape)/.test(name))
    return (
      d.selectedShapeCount() > 0 && shapesOf(activeSheet(d)).all().length > 1
    );
  if (/^shape/.test(name)) return d.hasSelectedShapes();
  return true;
}

/** Checked/value/visibility state of the contextual ribbon controls. */
export function contextualCommandState(
  d: Designer,
  name: string,
): CommandState | undefined {
  const enabled = contextualCommandEnabled(d, name);
  if (enabled === undefined) return undefined;
  const state: CommandState = {};
  if (name === 'FormatPane')
    state.enabled = hasSelectedChart(d) || d.hasSelectedShapes();
  if (
    /^(tableName|resizeTable|convertToRange|tableBindingSource|tableStyle|tableAllow)/.test(
      name,
    ) ||
    name === 'ConvertToDataTable' ||
    name === 'ConvertFromDataTable'
  ) {
    const table = activeTable(d);
    state.enabled = !!table;
    if (!table) return state;
    if (name === 'tableName') state.value = String(table.name());
    if (name === 'tableBindingSource') {
      /* The combo names the binding SOURCE the designer created: the trial reads
       * "Table1" for its own converted table (`bindingPath()` stays empty there,
       * `.probe/t74/convert42-official.json`) and shows nothing for a table the app
       * bound through `Table.bind()` (`.probe/t74/binding40-official.json`). */
      state.value = isDataTable(d, table) ? String(table.name()) : '';
      /* The trial shows one launcher at a time: Convert to Data Table for a
       * regular table, Convert from Data Table once the designer converted it. */
    }
    if (name === 'ConvertToDataTable') state.visible = !isDataTable(d, table);
    if (name === 'ConvertFromDataTable') state.visible = isDataTable(d, table);
    if (name in tableStyleFlags)
      state.checked = tableFlag(table, tableStyleFlags[name]);
    if (name === 'tableStyleTotalRow') state.checked = !!table.showFooter();
  }
  if (
    /^(quickLayout|changeColors|chartStyle|switchRowColumn|selectData|changeChartType|moveChart|chartAltText|addChartElement|axes|axisTitles|chartTitle|gridLines|dataLabel|legend|trendline|errorBar)/.test(
      name,
    )
  ) {
    state.enabled = hasSelectedChart(d);
    const chart = selectedCharts(d)[0];
    if (!chart) return state;
    if (name === 'chartTitleNone') state.checked = chartTitleRemoved(chart);
    if (name === 'chartTitleAboveChart')
      state.checked = !chartTitleRemoved(chart);
    if (name === 'legendNone')
      state.checked = !(
        chart.legend() /* The getter returns an untyped option bag. */ as
          { visible?: boolean } | undefined
      )?.visible;
    if (name.startsWith('legend')) {
      const legend: { visible?: boolean } | undefined = chart.legend();
      state.checked =
        name === 'legendNone' ? !legend?.visible : !!legend?.visible;
    }
    if (name.startsWith('dataLabel')) {
      const labels: { showValue?: boolean } | undefined = chart.dataLabels();
      state.checked =
        name === 'dataLabelsNone' ? !labels?.showValue : !!labels?.showValue;
    }
    // The core plot-area getter carries gridline visibility beyond the contract.
    if (name === 'gridLinesPrimaryMajorHorizontal')
      state.checked = !!(
        chart.plotArea() as
          { majorGridlines?: { visible?: boolean } } | undefined
      )?.majorGridlines?.visible;
  }
  if (
    name in sparklineShowFlags ||
    name === 'sparklineWeight' ||
    name === 'sparklineColor' ||
    name === 'sparklineMarkerColor'
  ) {
    const spark = activeSparkline(d) ?? selectedSparklines(d)[0];
    state.enabled = !!spark;
    if (!spark) return state;
    // The option interface has no index signature for the catalog’s runtime keys.
    const options = (spark.setting()?.options ?? {}) as Record<string, unknown>;
    if (name in sparklineShowFlags)
      state.checked = !!options[sparklineShowFlags[name]];
    if (name === 'sparklineWeight')
      state.value = weightDisplayText(
        pointsOf(Number(options.lineWeight ?? 1)),
      );
    if (name === 'sparklineColor')
      state.color = String(options.seriesColor ?? '#244062');
    if (name === 'sparklineMarkerColor')
      state.color = String(options.markersColor ?? '#95b3d7');
  }
  if (
    name === 'lineSparkline' ||
    name === 'columnSparkline' ||
    name === 'winLossSparkline'
  ) {
    const spark = activeSparkline(d);
    state.enabled = !!spark;
    state.checked =
      !!spark && Number(spark.sparklineType()) === sparklineTypeCommands[name];
  }
  if (name === 'shapeSizeHeight' || name === 'shapeSizeWidth') {
    const shape = selectedShapes(d)[0];
    state.enabled = !!shape;
    if (shape)
      state.value = Math.round(
        Number(name === 'shapeSizeHeight' ? shape.height() : shape.width()),
      );
  }
  return state;
}
