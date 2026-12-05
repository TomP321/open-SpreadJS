import * as GanttProject from './gantt/project.ts';
import * as GanttMapping from './gantt/mapping.ts';
import * as GanttDependency from './gantt/dependency.ts';
import * as GanttCollection from './gantt/collection.ts';
import * as GanttCalendar from './gantt/calendar.ts';
import * as GanttAppearance from './gantt/appearance.ts';
import { GanttSheet as GanttSheetClass } from './gantt/sheet/index.ts';
import { NamedCellTemplatesManager } from './named-cell-templates.ts';
import { CellStateManager } from './features/cell-state.ts';
import { TableSheet } from './tablesheet/index.ts';
import { TableSheetPanel } from './tablesheet/panel.ts';
import { GC as Enums } from './generated/enums.ts';
import { Workbook } from './workbook.ts';
import { Worksheet } from './worksheet.ts';
import { CellRange } from './range.ts';
import {
  Style,
  LineBorder,
  Range,
  NameInfo,
  Point,
  Rect,
} from './primitives.ts';
import { Events } from './events.ts';
import {
  Comment,
  CommentDeleteUndoAction,
  CommentManager,
  CommentPropertyUndoAction,
  Padding,
} from './comments.ts';
import { BuiltInRowActions } from './built-in-row-actions.ts';

export function sheetModel() {
  return {
    Workbook,
    Worksheet,
    NamedCellTemplates: { NamedCellTemplatesManager },
    CellState: { CellStateManager },
    TableSheet: {
      ...Enums.Spread.Sheets.TableSheet,
      TableSheet,
      TableSheetPanel,
      BuiltInRowActions,
    },
    GanttSheet: {
      GanttSheet: GanttSheetClass,
      ...Enums.Spread.Sheets.GanttSheet,
      ...GanttCalendar,
      ...GanttAppearance,
      ...GanttCollection,
      ...GanttDependency,
      ...GanttMapping,
      ...GanttProject,
    },
    CellRange,
    Style,
    LineBorder,
    Range,
    NameInfo,
    Point,
    Rect,
    Events,
    Comments: {
      ...Enums.Spread.Sheets.Comments,
      Comment,
      CommentManager,
      CommentDeleteUndoAction,
      CommentPropertyUndoAction,
      Padding,
    },
  };
}
