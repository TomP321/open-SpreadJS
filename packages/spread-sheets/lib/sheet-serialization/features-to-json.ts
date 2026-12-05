import type { Worksheet } from '../worksheet.ts';
import { serializeValue, type JsonRecord } from '../serialization.ts';
import { rangeToAddress } from '../features/data-validation.ts';
import type { SparklineGroup } from '../features/sparklines.ts';
import { autoMergeInfosToJSON } from '../auto-merge.ts';

export function featuresToJSON(
  sheet: Worksheet,
  result: JsonRecord,
  doneTables: Set<object>,
): void {
  result.rowOutlines = sheet.rowOutlines.toJSON();
  result.columnOutlines = sheet.columnOutlines.toJSON();
  // TASK 139 (battery `g2.outlineRow_cmd`, official normalized items `[,,item,item,item]`):
  // the outline records are plain JSON already — hand them to the shared-tree pass untouched so
  // the sparse `items` holes survive (the generic walker would materialize `undefined` as null,
  // which the trial does not show in its normalized JSON).
  // Both results were just populated with object records by the outline serializers.
  doneTables.add(result.rowOutlines as object);
  doneTables.add(result.columnOutlines as object);
  if (sheet.validationRecords.length)
    result.validations = sheet.validationRecords.map((record) => {
      record.validator._ranges(record.ranges);
      const json = record.validator.toJSON();
      json.ranges = record.ranges.map(rangeToAddress).join(', ');
      return json;
    });
  const conditionalJSON = sheet.conditionalFormats.toJSON();
  if (conditionalJSON.rules) result.conditionalFormats = conditionalJSON;
  if (sheet.tables._hasAny())
    /* TASK 146 battery (table-chart/insertTable, official probe): the trial's table record carries
     * the `reservedElement` member as an OWN key whose value stays undefined when unset (the tree
     * pass must not prune it, same shape as the style records' `name`/`fontForColumnWidth`
     * fillers); the record's VALUES are pre-serialised (Dates -> OADate) and the record object
     * joins `doneTables` so the shared walk stops at it. */
    result.tables = sheet.tables.all().map((table) => {
      const record = table.toJSON();
      const json: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(record))
        json[key] = value === undefined ? undefined : serializeValue(value);
      doneTables.add(json);
      return json;
    });
  if (sheet.pivotTables._hasAny())
    result.pivotTables = sheet.pivotTables
      ._list()
      .map((table: { _toJSON(): Record<string, unknown> }) => table._toJSON());
  // group() without a setter argument returns the owning group (the signature also covers chaining).
  if (sheet.sparklineCells.size)
    result.sparklineGroups = [
      ...new Set(
        [...sheet.sparklineCells.values()].map(
          (s) => s.group() as SparklineGroup,
        ),
      ),
    ].map((g) => g.toJSON());
  if (sheet.rowFilterValue) result.rowFilter = sheet.rowFilterValue.toJSON();
  if (!sheet.sparklineCells.size) delete result.sparklineGroups;
  const objects = [...sheet.floatingObjects.all(), ...sheet.pictures.all()];
  if (objects.length) result.floatingObjects = objects.map((o) => o.toJSON());
  else delete result.floatingObjects;
  const slicerShapes = sheet.slicers._count()
    ? sheet.slicers._toShapesJSON()
    : [];
  const chartShapes = sheet.charts._toShapesJSON();
  const dataChartShapes = sheet.dataCharts._toShapesJSON();
  if (
    sheet.shapes.all().length ||
    slicerShapes.length ||
    chartShapes.length ||
    dataChartShapes.length
  )
    result.shapes = [
      ...sheet.shapes.toJSON(),
      ...slicerShapes,
      ...chartShapes,
      ...dataChartShapes,
    ];
  else delete result.shapes;
  if (sheet.charts._hasFlag())
    result.preserveUnsupportedChartFlag =
      sheet.charts.preserveUnsupportedChart() ?? false;
  else delete result.preserveUnsupportedChartFlag;
  if (sheet.slicers.all().length) result.slicers = sheet.slicers.toJSON();
  else delete result.slicers;
  result.cellStates = sheet.cellStates._toJSON();
  result.states ??= {};
  result.outlineColumnOptions ??= {};
  result.autoMergeRangeInfos = autoMergeInfosToJSON(sheet);
  if (sheet.comments.all().length)
    result.comments = sheet.comments.all().map((c) => c.toJSON());
  const commentStyles = sheet.comments._toSheetJSON();
  if (Object.keys(commentStyles).length) result.c = commentStyles;
  if (sheet.threadedComments.size())
    result.threadedComments = sheet.threadedComments.toJSON();
  if (sheet.names.size)
    result.names = sheet.getCustomNames().map((n) => n.toJSON(sheet.name()));
  // (TASK 134: sheet-scoped names are qualified with the owning sheet, see `NameInfo.toJSON`.)
}
