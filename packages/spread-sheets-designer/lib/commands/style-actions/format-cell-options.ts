import type { DesignerApi as Designer } from '../../designer-api.ts';
import { mergeCenter, unmerge } from './merge.ts';
import { normalizeCellButtons, normalizeDecoration } from './decoration.ts';

export function applyFormatProtectionAndCellOptions(
  d: Designer,
  data: Record<string, unknown>,
  draft: Record<string, unknown> | undefined,
  set: (property: string, value: unknown) => void,
): void {
  if (data.locked !== undefined) set('locked', !!data.locked);
  if (data.hidden !== undefined) set('hidden', !!data.hidden);
  // TASK 149 (ex/fc-protection-allowedit-ok, official): the trial's "Allow Edit in Cell" box writes
  // the style member `allowEditInCell` (probed unchecked: allowEditInCell:false).
  if (data.allowEdit !== undefined) set('allowEditInCell', !!data.allowEdit);
  if (data.mergeCells !== undefined) {
    // TASK 111 (trial probe): the Format Cells Merge cells box writes only the span
    // (`mergeCells` semantics), unlike the ribbon Merge & Centre which also centers;
    // a single-cell selection stays a plain cell. Merging is range-only: the New Cell
    // Style draft ignores it.
    if (draft) {
      /* no merges on a style draft */
    } else if (data.mergeCells) mergeCenter(d, 'span');
    else unmerge(d);
  }
  if (data.cellButtons !== undefined)
    set('cellButtons', normalizeCellButtons(data.cellButtons));
  if (data.decoration !== undefined)
    set('decoration', normalizeDecoration(data.decoration));
  if (
    data.paddingLeft !== undefined ||
    data.paddingRight !== undefined ||
    data.paddingTop !== undefined ||
    data.paddingBottom !== undefined
  ) {
    set(
      'cellPadding',
      `${Number(data.paddingTop ?? 0)} ${Number(data.paddingRight ?? 0)} ${Number(data.paddingBottom ?? 0)} ${Number(data.paddingLeft ?? 0)}`,
    );
  }
  if (
    data.labelText !== undefined ||
    data.labelAlignment !== undefined ||
    data.labelVisibility !== undefined ||
    data.labelMarginTop !== undefined ||
    data.labelFontFamily !== undefined ||
    data.labelFontSize !== undefined
  ) {
    set('watermark', String(data.labelText ?? '') || undefined);
    set('labelOptions', {
      font: `${data.labelItalic ? 'italic' : 'normal'} ${data.labelBold ? 'bold' : 'normal'} ${String(data.labelFontSize ?? '11')}pt ${String(data.labelFontFamily ?? 'Calibri')}`,
      foreColor: String(data.labelForeColor ?? '#808080'),
      alignment: Number(data.labelAlignment ?? 0),
      visibility: Number(data.labelVisibility ?? 2),
      margin: `${Number(data.labelMarginTop ?? 0)} ${Number(data.labelMarginRight ?? 0)} ${Number(data.labelMarginBottom ?? 0)} ${Number(data.labelMarginLeft ?? 0)}`,
    });
  }
  if (data.textDecoration !== undefined)
    set('textDecoration', data.textDecoration);
  if (data.maskPattern !== undefined || data.maskType !== undefined) {
    set(
      'mask',
      data.maskType === 'none' || data.maskPattern === ''
        ? undefined
        : {
            pattern: String(data.maskPattern ?? ''),
            ...(data.maskPlaceholder === undefined ||
            data.maskPlaceholder === '' ||
            data.maskPlaceholder === '_'
              ? {}
              : { placeholder: String(data.maskPlaceholder) }),
            ...(data.maskExcludeLiteral === undefined
              ? {}
              : { excludeLiteral: !!data.maskExcludeLiteral }),
            ...(data.maskExcludePlaceholder === undefined
              ? {}
              : { excludePlaceholder: !!data.maskExcludePlaceholder }),
          },
    );
  }
}
