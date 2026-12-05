import type { Worksheet } from '../worksheet.ts';
import {
  list,
  object,
  styleFromJSON,
  type JsonRecord,
} from '../serialization.ts';
import { Comment } from '../comments.ts';
import { validatorFromJSON } from '../features/data-validation.ts';
import { isSlicerShapeJson } from '../features/slicers/shapes-section.ts';
import {
  Sparkline,
  SparklineGroup,
  SparklineSetting,
} from '../features/sparklines.ts';
import { filterFromJSON } from '../features/filters.ts';

export function featuresFromJSON(sheet: Worksheet, json: JsonRecord): void {
  for (const raw of list(json.namedStyles)) {
    const style = styleFromJSON(raw);
    if (typeof style !== 'string') sheet.addNamedStyle(style);
  }
  for (const raw of list(json.names)) {
    const n = object(raw);
    sheet.addCustomName(
      String(n.name),
      String(n.formula),
      Number(n.row ?? 0),
      Number(n.col ?? 0),
      // The optional comment is passed through from the serialized name record.
      n.comment as string | undefined,
      Boolean(n.isReadOnly),
    );
  }
  for (const raw of list(json.comments)) {
    const c = new Comment();
    c.fromJSON(object(raw));
    sheet.comments.set(c.rowIndex(), c.colIndex(), c);
  }
  // The object checks establish the serialized comment-record branches.
  if (json.c && typeof json.c === 'object')
    sheet.comments._fromSheetJSON(json.c as JsonRecord);
  if (json.threadedComments && typeof json.threadedComments === 'object')
    sheet.threadedComments.fromJSON(json.threadedComments as JsonRecord);
  sheet.validationRecords = [];
  for (const raw of list(json.validations)) {
    const record = validatorFromJSON(raw);
    sheet.validationRecords.push(record.record);
    for (const rect of record.record.ranges)
      for (let r = rect.row; r < rect.row + rect.rowCount; r++)
        for (let c = rect.col; c < rect.col + rect.colCount; c++)
          sheet.ensure(r, c).validator = record.validator;
  }
  sheet.floatingObjects._fromJSON(list(json.floatingObjects).map(object));
  sheet.pictures._fromJSON(list(json.floatingObjects).map(object));
  sheet.shapes._fromJSON(
    list(json.shapes)
      .map(object)
      .filter(
        (o) =>
          !isSlicerShapeJson(o) &&
          Number(o.shapeType) !== 8 &&
          Number(o.shapeType) !== 9,
      ),
  );
  sheet.charts._fromShapesJSON(
    list(json.shapes)
      .map(object)
      .filter((o) => Number(o.shapeType) === 8),
  );
  sheet.dataCharts._fromShapesJSON(
    list(json.shapes)
      .map(object)
      .filter((o) => Number(o.shapeType) === 9),
  );
  sheet.sparklineCells.clear();
  for (const raw of list(json.sparklineGroups)) {
    const groupRecord = object(raw);
    // Sparkline settings carry primitive values under dynamic keys in the JSON schema.
    const setting = new SparklineSetting(
      object(groupRecord.setting) as Record<string, string | number | boolean>,
    );
    const group = new SparklineGroup(
      Number(groupRecord.sparklineType),
      setting,
    );
    for (const data of list(groupRecord.sparklines)) {
      const spark = Sparkline.fromJSON(
        object(data),
        group.sparklineType,
        setting,
      );
      spark._sheet = sheet;
      group.add(spark);
      sheet.sparklineCells.set(`${spark.row}:${spark.column}`, spark);
    }
  }
  sheet.conditionalFormats.fromJSON(json.conditionalFormats ?? {});
  sheet.cellStates._fromJSON(json.cellStates);
  sheet.tables._clear();
  sheet.tables._fromJSON(json.tables);
  sheet.slicers.fromJSON(json.slicers);
  sheet.rowOutlines.fromJSON(json.rowOutlines ?? { items: [] });
  sheet.columnOutlines.fromJSON(json.columnOutlines ?? { items: [] });
  if (json.rowFilter) {
    const filter = filterFromJSON(json.rowFilter);
    sheet.rowFilterValue = filter;
    filter._attach(sheet);
    // Stored filter rows are numeric indices; preserve the permissive loader and nullish fallback.
    for (const row of ((json.rowFilter as JsonRecord).filteredOutRows as
      number[] | undefined) ?? [])
      sheet.setRowVisible(row, false);
  } else sheet.rowFilterValue = null;
}
