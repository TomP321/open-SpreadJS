import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  beginFormatStylePick,
  takeFormatStyleTarget,
  styleFromFormatData,
} from '../dialogs/style-bridge.ts';
import { buildFormatData } from '../designer-dialogs.ts';
import { FORMAT_TEMPLATE } from './templates.ts';
import type { TableElementStyle } from '../dialogs/TableStyleDialogs.tsx';

/** Opens the Format Cells dialog for a draft owned by another dialog. */
export function openFormatCellsFor(
  designer: Designer,
  style: Record<string, unknown> | undefined,
  tabs: string[] | undefined,
  tab: string,
  onDone: (style: Record<string, unknown> | null) => void,
): void {
  const data = beginFormatStylePick(
    { onOk: (result) => onDone(result), onCancel: () => onDone(null) },
    buildFormatData(designer),
    style,
    tabs,
  );
  designer.showDialog(
    FORMAT_TEMPLATE,
    data,
    (submitted) => {
      const target = takeFormatStyleTarget();
      target?.onOk(styleFromFormatData(submitted));
    },
    () => {
      takeFormatStyleTarget()?.onCancel?.();
    },
  );
  const state = designer.dialog;
  if (state) state.initialTab = tab;
  designer.invalidate();
}

/** The dialog keeps the element style in its own shape; the pick needs a record. */
export function tableElementStyleToRecord(
  style: TableElementStyle,
): Record<string, unknown> {
  const record: Record<string, unknown> = {
    fontFamily: style.family,
    fontSize: style.size,
    fontStyle: style.italic ? 'italic' : 'normal',
    fontWeight: style.bold ? 'bold' : 'normal',
  };
  if (style.backColor) record.backColor = style.backColor;
  if (style.foreColor) record.foreColor = style.foreColor;
  for (const [key, border] of Object.entries(style.borders)) {
    record[`border${key[0]!.toUpperCase()}${key.slice(1)}`] = {
      style: border.style,
      ...(border.color ? { color: border.color } : {}),
    };
  }
  return record;
}
