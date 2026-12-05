import type { RowAction } from './sheet-types.ts';

/**
 * The composed built-in row action the trial reports for a fresh TableSheet, both in
 * `rowActionOptions()` read-back and in workbook JSON (probe .probe/api-sweep-item2d.json:
 * fresh trial answers [{name:'composedPinDirtyNewWarningRow', icons:[ROW_ACTION_* names]}]).
 * Its icons are internal named constants handled by the row-state renderer, so the user
 * icon pipeline skips this entry.
 */
export const COMPOSED_ROW_ACTION: RowAction = {
  name: 'composedPinDirtyNewWarningRow',
  icons: [
    'ROW_ACTION_PIN_ROW',
    'ROW_ACTION_NEW_ROW',
    'ROW_ACTION_INSERTED_ROW',
    'ROW_ACTION_UPDATED_ROW',
    'ROW_ACTION_WARNING_INFO',
  ],
};
/** True when a list is exactly the trial's default composed built-in action. */
export function isDefaultRowActionOptions(options: unknown): boolean {
  // Array.isArray cannot express the expected row-action element; inspect its descriptor as supplied.
  return (
    Array.isArray(options) &&
    options.length === 1 &&
    (options[0] as RowAction)?.name === COMPOSED_ROW_ACTION.name &&
    JSON.stringify((options[0] as RowAction).icons) ===
      JSON.stringify(COMPOSED_ROW_ACTION.icons)
  );
}

/**
 * The four default column style rules the trial serializes in every data-view JSON
 * (probe .probe/api-sweep-item2d.json `standaloneView.options`; public API data).
 */
export function tableViewStyleRules(): Record<string, unknown> {
  const rule = (state: number) => ({
    rule: { area: 1, direction: 2, state },
    style: { decoration: { icons: [{ src: '' }] } },
  });
  return {
    pin: rule(1024),
    primaryKey: rule(2048),
    readonly: rule(4),
    required: rule(4096),
  };
}

/**
 * Default `addition.options` blob of a TableSheet tab, reproduced from the trial's
 * workbook JSON (probe .probe/api-sweep-item2d.json `additionA.options`; public API data).
 * `alternatingRowOptions.style[0].backColor` follows the applied table theme's first-row
 * strip token (Light2 -> 'Accent 1 80', dark1 -> 'Text 1 25').
 */
export function tableSheetDefaultOptions(
  theme?: { toJSON?: () => Record<string, unknown> } | null,
): Record<string, unknown> {
  // Theme JSON stores style records by slot name; the generic serializer exposes an open object.
  const stripStyle = (theme?.toJSON?.() ?? {}) as Record<
    string,
    Record<string, unknown>
  >;
  const alternating =
    typeof stripStyle.firstRowStripStyle?.backColor === 'string'
      ? stripStyle.firstRowStripStyle.backColor
      : 'Accent 1 80';
  const item = (name: string, icon: string) => ({
    name,
    text: name,
    iconClass: `gc-defined-column-type-icon-${icon}`,
  });
  return {
    allowAddNew: true,
    defaultStackRowHeight: null,
    menuItemVisibility: {
      promoteMenuItemVisible: false,
      demoteMenuItemVisible: false,
      moveUpMenuItemVisible: false,
      moveDownMenuItemVisible: false,
      addBeforeMenuItemVisible: false,
      addAfterMenuItemVisible: false,
      addAboveMenuItemVisible: false,
      addBelowMenuItemVisible: false,
      expandAllLevelMenuItemVisible: false,
      collapseAllLevelMenuItemVisible: false,
      expandToLevelMenuItemVisible: false,
    },
    alternatingRowOptions: {
      step: [1, 1],
      style: [{ backColor: alternating }, null],
    },
    isDesignMode: false,
    showRowNumber: false,
    enableDefineColumn: false,
    defineColumnCommand: 'gc.spread.contextMenu.defineColumn',
    submitDefineColumnCommand: 'gc.spread.defineColumn.submit',
    columnTypeItems: [
      item('Number', 'number'),
      item('Text', 'text'),
      item('Formula', 'formula'),
      item('Lookup', 'lookup'),
      item('Date', 'date'),
      item('Checkbox', 'checkbox'),
      item('Select', 'select'),
      item('Currency', 'currency'),
      item('Percent', 'percent'),
      item('Phone', 'phone'),
      item('Email', 'email'),
      item('URL', 'url'),
      item('CreatedTime', 'createdtime'),
      item('ModifiedTime', 'modifiedtime'),
      item('Attachment', 'attachment'),
      item('Barcode', 'barcode'),
    ],
    groupLayout: { mode: 0 },
    allowSorts: true,
  };
}
