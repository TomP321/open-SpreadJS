/* Designer context-menu registry — the entry list the reference Designer registers into the
 * public `spread.contextMenu.menuData` (observed through that public API: names, English texts,
 * command names, nesting; see .probe/t156/official-menudata.json). The Designer pushes the
 * missing entries into the workbook's menuData on init, and consults menuData whenever it
 * builds a context menu, so app customizations made through the public API (rename via `text`,
 * grey out via `disable`, remove the entry) behave exactly like the reference product.
 * TASK 156 item 5. */

/** One `contextMenu.menuData` entry (subset of the core MenuItemData fields the registry uses). */
export interface DesignerMenuItemData {
  name?: string;
  text?: string;
  command?: string;
  iconClass?: string;
  type?: string;
  group?: string;
  workArea?: string;
  title?: string;
  itemClass?: string;
  subMenu?: DesignerMenuItemData[];
}

/** The reference Designer's menuData contents, in its own order (4 nameless separator rows included). */
export const DESIGNER_MENU_ENTRIES: DesignerMenuItemData[] = [
  {
    name: 'contextMenuCut',
    text: 'Cut',
    command: 'contextMenuCut',
    iconClass: 'gc-spread-cut',
  },
  {
    name: 'contextMenuCopy',
    text: 'Copy',
    command: 'contextMenuCopy',
    iconClass: 'gc-spread-copy',
  },
  {
    name: 'contextMenuPaste',
    text: 'Paste Options:',
    command: 'contextMenuPaste',
    iconClass: 'gc-spread-pasteOptions',
    type: 'groupHeader',
  },
  {
    name: 'designerPasteAll',
    text: 'Paste All',
    command: 'designerPasteAll',
    iconClass: 'gc-spread-pasteAll',
    group: 'contextMenuPaste',
  },
  {
    name: 'pasteFormula',
    text: 'Paste Formula',
    command: 'pasteFormula',
    iconClass: 'gc-spread-pasteFormula',
    group: 'contextMenuPaste',
  },
  {
    name: 'designerPasteValues',
    text: 'Paste Value',
    command: 'designerPasteValues',
    iconClass: 'gc-spread-pasteValues',
    group: 'contextMenuPaste',
  },
  {
    name: 'designerPasteFormatting',
    text: 'Paste Formatting',
    command: 'designerPasteFormatting',
    iconClass: 'gc-spread-pasteFormatting',
    group: 'contextMenuPaste',
  },
  {
    name: 'pasteValuesFormatting',
    text: 'Values & Formatting',
    command: 'pasteValuesFormatting',
    iconClass: 'gc-spread-pasteValuesFormatting',
    group: 'contextMenuPaste',
  },
  {
    name: 'pasteFormulaFormatting',
    text: 'Formula & Formatting',
    command: 'pasteFormulaFormatting',
    iconClass: 'gc-spread-pasteFormulaFormatting',
    group: 'contextMenuPaste',
  },
  { text: '' },
  { text: '' },
  {
    name: 'ContextMenuPasteSpecial',
    text: 'Paste Special...',
    command: 'ContextMenuPasteSpecial',
    type: 'splitSubMenu',
    subMenu: [
      { name: 'gc.spread.designer.pasteSpecialPasteGroup', text: 'Paste' },
      {
        name: 'gc.spread.designer.pasteAll',
        text: 'Paste',
        command: 'gc.spread.contextMenu.pasteAll',
      },
      {
        name: 'gc.spread.designer.pasteFormula',
        text: 'Formula',
        command: 'gc.spread.contextMenu.pasteFormula',
      },
      {
        name: 'gc.spread.designer.formulaAndNumberFormats',
        text: 'Formula & Number Formatting',
        command: 'gc.spread.contextMenu.pasteFormulaAndNumberFormat',
      },
      {
        name: 'gc.spread.designer.keepSourceFormatting',
        text: 'Keep Source Formatting',
        command: 'gc.spread.contextMenu.pasteKeepSourceFormatting',
      },
      {
        name: 'gc.spread.designer.noBorders',
        text: 'No Borders',
        command: 'gc.spread.contextMenu.pasteNoBorders',
      },
      {
        name: 'gc.spread.designer.keepSourceColumnWidth',
        text: 'Keep Source Column Widths',
        command: 'gc.spread.contextMenu.pasteColumnWidth',
      },
      {
        name: 'gc.spread.designer.Transpose',
        text: 'Transpose',
        command: 'gc.spread.contextMenu.pasteTranspose',
      },
      {
        name: 'gc.spread.designer.pasteSpecialPasteValueGroup',
        text: 'Paste Values',
      },
      {
        name: 'gc.spread.designer.PasteValue',
        text: 'Values',
        command: 'gc.spread.contextMenu.pasteValues',
      },
      {
        name: 'gc.spread.designer.PasteValue&NumberFormat',
        text: 'Values & Number Formatting',
        command: 'gc.spread.contextMenu.pasteValueAndNumberFormats',
      },
      {
        name: 'gc.spread.designer.PasteValue&SourceFormat',
        text: 'Values & Source Formatting',
        command: 'gc.spread.contextMenu.pasteValueAndSourceFormats',
      },
      {
        name: 'gc.spread.designer.pasteSpecialOtherOptionsGroup',
        text: 'Other Paste Options',
      },
      {
        name: 'gc.spread.designer.PasteFormatting',
        text: 'Formatting',
        command: 'gc.spread.contextMenu.pasteFormatting',
      },
      {
        name: 'gc.spread.designer.PasteLink',
        text: 'Paste Link',
        command: 'gc.spread.contextMenu.pasteLink',
      },
      {
        name: 'gc.spread.designer.PasteLinkedPicture',
        text: 'Linked Picture',
        command: 'gc.spread.designer.LinkedPicture',
      },
      {},
      {
        name: 'pasteSpecial',
        text: 'Paste Special...',
        command: 'openPasteSpecialDialog',
      },
    ],
  },
  {
    name: 'floatingObjectCut',
    text: 'Cut',
    command: 'floatingObjectCut',
    iconClass: 'gc-spread-cut',
  },
  {
    name: 'floatingObjectCopy',
    text: 'Copy',
    command: 'floatingObjectCopy',
    iconClass: 'gc-spread-copy',
  },
  {
    name: 'contextMenuCutShapes',
    text: 'Cut',
    command: 'contextMenuCutShapes',
    iconClass: 'gc-spread-cut',
  },
  {
    name: 'contextMenuCopyShapes',
    text: 'Copy',
    command: 'contextMenuCopyShapes',
    iconClass: 'gc-spread-copy',
  },
  {
    name: 'contextMenuImageRichDataPlaceInCell',
    text: 'Place in Cell',
    command: 'contextMenuImageRichDataPlaceInCell',
    subMenu: [
      {
        name: 'contextMenuImageRichDataPlaceOverCells',
        text: 'Place over Cells',
        command: 'contextMenuImageRichDataPlaceOverCells',
      },
      {
        name: 'contextMenuImageRichDataShowPreview',
        text: 'Show Preview',
        command: 'contextMenuImageRichDataShowPreview',
      },
    ],
  },
  {
    name: 'contextMenuImageRichDataViewAltText',
    text: 'View Alt Text',
    command: 'contextMenuImageRichDataViewAltText',
    iconClass: 'ctx-button-shape-alt-text',
  },
  {
    name: 'resetChartColor',
    text: 'Reset to Match Style',
    command: 'resetChartColor',
    iconClass: 'gc-spread-resetChartColor',
  },
  {
    name: 'changeChartTypeDialog',
    text: 'Change Chart Type...',
    command: 'changeChartTypeDialog',
    iconClass: 'gc-spread-changeChartTypeDialog',
  },
  {
    name: 'selectChartDataDialog',
    text: 'Select Data...',
    command: 'selectChartDataDialog',
    iconClass: 'gc-spread-selectChartDataDialog',
  },
  {
    name: 'moveChartDialog',
    text: 'Move Chart...',
    command: 'moveChartDialog',
    iconClass: 'gc-spread-moveChartDialog',
  },
  {
    name: 'formatChart',
    text: 'Format Chart Area...',
    command: 'formatChart',
    iconClass: 'gc-spread-formatChart',
    type: 'chartFormat',
  },
  { name: 'insertDialog', text: 'Insert...', command: 'insertDialog' },
  { name: 'deleteDialog', text: 'Delete...', command: 'deleteDialog' },
  {
    name: 'gc.spread.contextMenu.insertColumns',
    text: 'Insert',
    command: 'gc.spread.contextMenu.insertColumns',
  },
  {
    name: 'gc.spread.contextMenu.deleteColumns',
    text: 'Delete',
    command: 'gc.spread.contextMenu.deleteColumns',
  },
  {
    name: 'gc.spread.contextMenu.insertRows',
    text: 'Insert',
    command: 'gc.spread.contextMenu.insertRows',
  },
  {
    name: 'gc.spread.contextMenu.deleteRows',
    text: 'Delete',
    command: 'gc.spread.contextMenu.deleteRows',
  },
  {
    name: 'tableInsert',
    text: 'Insert',
    command: 'tableInsert',
    subMenu: [
      {
        name: 'tableInsertColumnsLeftForContextMenu',
        text: 'Table Columns to the Left',
        command: 'tableInsertColumnsLeftForContextMenu',
      },
      {
        name: 'tableInsertColumnsRightForContextMenu',
        text: 'Table Columns to the Right',
        command: 'tableInsertColumnsRightForContextMenu',
      },
      {
        name: 'tableInsertRowsAboveForContextMenu',
        text: 'Table Rows Above',
        command: 'tableInsertRowsAboveForContextMenu',
      },
      {
        name: 'tableInsertRowsBelowForContextMenu',
        text: 'Table Row Below',
        command: 'tableInsertRowsBelowForContextMenu',
      },
      {
        name: 'gc.spread.contextMenu.insertEntireSheetRows',
        text: 'Entire Sheet Row',
        command: 'gc.spread.contextMenu.insertEntireSheetRows',
      },
    ],
  },
  {
    name: 'tableDelete',
    text: 'Delete',
    command: 'tableDelete',
    subMenu: [
      {
        name: 'tableDeleteColumnsForContextMenu',
        text: 'Table Columns',
        command: 'tableDeleteColumnsForContextMenu',
      },
      {
        name: 'tableDeleteRowsForContextMenu',
        text: 'Table Rows',
        command: 'tableDeleteRowsForContextMenu',
      },
      {
        name: 'gc.spread.contextMenu.deleteEntireSheetRows',
        text: 'Entire Sheet Row',
        command: 'gc.spread.contextMenu.deleteEntireSheetRows',
      },
    ],
  },
  {
    name: 'gc.spread.contextMenu.clearContents',
    text: 'Clear Contents',
    command: 'gc.spread.contextMenu.clearContents',
  },
  { text: '' },
  { text: '' },
  {
    name: 'gc.spread.contextMenu.rowHeaderinsertCopiedCells',
    text: 'Insert Copied Cells',
    command: 'gc.spread.contextMenu.rowHeaderinsertCopiedCells',
  },
  {
    name: 'gc.spread.contextMenu.rowHeaderinsertCutCells',
    text: 'Insert Cut Cells',
    command: 'gc.spread.contextMenu.rowHeaderinsertCutCells',
  },
  {
    name: 'gc.spread.contextMenu.colHeaderinsertCopiedCells',
    text: 'Insert Copied Cells',
    command: 'gc.spread.contextMenu.colHeaderinsertCopiedCells',
  },
  {
    name: 'gc.spread.contextMenu.colHeaderinsertCutCells',
    text: 'Insert Cut Cells',
    command: 'gc.spread.contextMenu.colHeaderinsertCutCells',
  },
  {
    name: 'insertCopiedCells',
    text: 'Insert Copied Cells...',
    command: 'insertCopiedCells',
    subMenu: [
      {
        name: 'gc.spread.contextMenu.insertCopiedCellsshiftCellsRight',
        text: 'Shift Cells Right',
        command: 'gc.spread.contextMenu.insertCopiedCellsshiftCellsRight',
      },
      {
        name: 'gc.spread.contextMenu.insertCopiedCellsshiftCellsDown',
        text: 'Shift Cells Down',
        command: 'gc.spread.contextMenu.insertCopiedCellsshiftCellsDown',
      },
    ],
  },
  {
    name: 'insertCutCells',
    text: 'Insert Cut Cells...',
    command: 'insertCutCells',
    subMenu: [
      {
        name: 'gc.spread.contextMenu.insertCutCellsshiftCellsRight',
        text: 'Shift Cells Right',
        command: 'gc.spread.contextMenu.insertCutCellsshiftCellsRight',
      },
      {
        name: 'gc.spread.contextMenu.insertCutCellsshiftCellsDown',
        text: 'Shift Cells Down',
        command: 'gc.spread.contextMenu.insertCutCellsshiftCellsDown',
      },
    ],
  },
  {
    name: 'gc.spread.contextMenu.insertSheet',
    text: 'Insert',
    command: 'gc.spread.contextMenu.insertSheet',
  },
  {
    name: 'gc.spread.contextMenu.deleteSheet',
    text: 'Delete',
    command: 'gc.spread.contextMenu.deleteSheet',
    iconClass: 'gc-spread-deleteSheet',
  },
  {
    name: 'startEditSheetName',
    text: 'Rename',
    command: 'startEditSheetName',
    iconClass: 'gc-spread-startEditSheetName',
  },
  {
    name: 'sheetTabMoveOrCopy',
    text: 'Move or Copy...',
    command: 'sheetTabMoveOrCopy',
  },
  {
    name: 'gc.spread.contextMenu.changeSheetTabPosition',
    text: 'SheetTab Position',
    command: 'gc.spread.contextMenu.changeSheetTabPosition',
    subMenu: [
      { name: 'sheetTabLeft', text: 'Left', command: 'sheetTabLeft' },
      { name: 'sheetTabRight', text: 'Right', command: 'sheetTabRight' },
      { name: 'sheetTabBottom', text: 'Bottom', command: 'sheetTabBottom' },
      { name: 'sheetTabTop', text: 'Top', command: 'sheetTabTop' },
    ],
  },
  {
    name: 'unprotectSheet',
    text: 'Unprotect Sheet...',
    command: 'unprotectSheet',
    iconClass: 'gc-spread-protectSheet',
  },
  {
    name: 'protectSheet',
    text: 'Protect Sheet...',
    command: 'protectSheet',
    iconClass: 'gc-spread-protectSheet',
  },
  {
    name: 'gc.spread.contextMenu.filter',
    text: 'Filter',
    command: 'gc.spread.contextMenu.filter',
  },
  {
    name: 'sort',
    text: 'Sort',
    command: 'sort',
    subMenu: [
      {
        name: 'contextMenuSortAscend',
        text: 'Sort A to Z',
        command: 'contextMenuSortAscend',
      },
      {
        name: 'contextMenuSortDescend',
        text: 'Sort Z to A',
        command: 'contextMenuSortDescend',
      },
      { name: 'customSort', text: 'Custom Sort...', command: 'customSort' },
    ],
  },
  {
    name: 'table',
    text: 'Table',
    command: 'table',
    subMenu: [
      { name: 'totalsRow', text: 'Totals Row', command: 'totalsRow' },
      {
        name: 'contextMenuTableToRange',
        text: 'Convert to Range',
        command: 'contextMenuTableToRange',
      },
      {
        name: 'TableConvertToDataTable',
        text: 'Convert to Data Table',
        command: 'TableConvertToDataTable',
      },
      {
        name: 'TableConvertFromDataTable',
        text: 'Convert from Data Table',
        command: 'TableConvertFromDataTable',
      },
    ],
  },
  {
    name: 'gc.spread.insertThreadedComment',
    text: 'New Threaded Comment',
    command: 'gc.spread.contextMenu.insertThreadedComment',
    iconClass: 'gc-spread-insertThreadedComment',
  },
  {
    name: 'gc.spread.editThreadedComment',
    text: 'Reply to Threaded Comment',
    command: 'gc.spread.contextMenu.replyToThreadedComment',
    iconClass: 'gc-spread-editThreadedComment',
  },
  {
    name: 'gc.spread.insertComment',
    text: 'Insert Comment',
    command: 'gc.spread.contextMenu.insertComment',
    iconClass: 'gc-spread-insertComment',
  },
  {
    name: 'gc.spread.editComment',
    text: 'Edit Comment',
    command: 'gc.spread.contextMenu.editComment',
    iconClass: 'gc-spread-editComment',
  },
  {
    name: 'gc.spread.contextMenu.deleteThreadedComment',
    text: 'Delete Threaded Comment',
    command: 'gc.spread.contextMenu.deleteThreadedComment',
    iconClass: 'gc-spread-deleteThreadedComment',
  },
  {
    name: 'gc.spread.contextMenu.deleteComment',
    text: 'Delete Comment',
    command: 'gc.spread.contextMenu.deleteComment',
    iconClass: 'gc-spread-deleteComment',
  },
  {
    name: 'gc.spread.contextMenu.toggleComment',
    text: 'Show/Hide Comments',
    command: 'gc.spread.contextMenu.toggleComment',
  },
  {
    name: 'formatComment',
    text: 'Format Comment...',
    command: 'formatComment',
    iconClass: 'gc-spread-formatComment',
  },
  {
    name: 'formatCells',
    text: 'Format Cells...',
    command: 'formatCells',
    iconClass: 'gc-spread-formatCells',
  },
  {
    name: 'transformCells',
    text: 'Transform Cells...',
    command: 'transformCells',
    iconClass: 'gc-spread-transform-cells',
  },
  {
    name: 'editCellType',
    text: 'Edit CellType...',
    command: 'editCellType',
    iconClass: 'gc-spread-editCellType',
  },
  {
    name: 'editCellDropdowns',
    text: 'Edit Cell Dropdowns...',
    command: 'editCellDropdowns',
    iconClass: 'gc-spread-editCellDropdowns',
  },
  {
    name: 'link',
    text: 'Link...',
    command: 'link',
    iconClass: 'gc-spread-link',
  },
  {
    name: 'editHyperlink',
    text: 'Edit Hyperlink...',
    command: 'editHyperlink',
    iconClass: 'gc-spread-link',
  },
  { name: 'openHyperlink', text: 'Open Hyperlink', command: 'openHyperlink' },
  {
    name: 'removeHyperlink',
    text: 'Remove Hyperlink',
    command: 'removeHyperlink',
    iconClass: 'gc-spread-removeHyperlink',
  },
  {
    name: 'removeHyperlinks',
    text: 'Remove Hyperlinks',
    command: 'removeHyperlinks',
    iconClass: 'gc-spread-removeHyperlink',
  },
  {
    name: 'richText',
    text: 'Rich text...',
    command: 'richText',
    iconClass: 'gc-spread-richText',
  },
  { name: 'defineName', text: 'Define Name...', command: 'defineName' },
  { name: 'cellTag', text: 'Tag...', command: 'cellTag' },
  { name: 'defaultValue', text: 'Default Value...', command: 'defaultValue' },
  {
    name: 'createNamedCellTemplate',
    text: 'Create Cell Template...',
    command: 'createNamedCellTemplate',
  },
  { name: 'cellAltText', text: 'Alternative Text...', command: 'cellAltText' },
  { name: 'rowTag', text: 'Tag...', command: 'rowTag' },
  { name: 'colTag', text: 'Tag...', command: 'colTag' },
  { name: 'columnWidth', text: 'Column Width...', command: 'columnWidth' },
  { name: 'rowHeight', text: 'Row Height...', command: 'rowHeight' },
  {
    name: 'gc.spread.contextMenu.hideColumns',
    text: 'Hide',
    command: 'gc.spread.contextMenu.hideColumns',
  },
  {
    name: 'gc.spread.contextMenu.hideRows',
    text: 'Hide',
    command: 'gc.spread.contextMenu.hideRows',
  },
  {
    name: 'gc.spread.contextMenu.unhideColumns',
    text: 'Unhide',
    command: 'gc.spread.contextMenu.unhideColumns',
  },
  {
    name: 'gc.spread.contextMenu.unhideRows',
    text: 'Unhide',
    command: 'gc.spread.contextMenu.unhideRows',
  },
  { name: 'columnHeaders', text: 'Headers...', command: 'columnHeaders' },
  {
    name: 'contextMenuOutlineColumn',
    text: 'Outline Column...',
    command: 'contextMenuOutlineColumn',
  },
  { name: 'rowHeaders', text: 'Headers...', command: 'rowHeaders' },
  {
    name: 'showTabColor',
    text: 'Tab Color',
    command: 'showTabColor',
    type: 'colorPicker',
    subMenu: [{ name: '1796164543866', text: '1796164543865' }],
  },
  {
    name: 'gc.spread.contextMenu.hideSheet',
    text: 'Hide',
    command: 'gc.spread.contextMenu.hideSheet',
  },
  {
    name: 'contextMenuUnhideSheet',
    text: 'Unhide',
    command: 'contextMenuUnhideSheet',
  },
  { name: 'sheetTag', text: 'Tag...', command: 'sheetTag' },
  {
    name: 'slicerPasteOptions',
    text: 'Paste Options:',
    command: 'slicerPasteOptions',
    iconClass: 'gc-spread-pasteOptions',
    type: 'groupHeader',
  },
  {
    name: 'gc.spread.contextMenu.pasteAll',
    text: 'Paste All',
    command: 'gc.spread.contextMenu.pasteAll',
    iconClass: 'gc-spread-pasteAll',
    group: 'designer.slicerPasteOptions',
  },
  {
    name: 'gc.spread.contextMenu.slicerSortAscend',
    text: 'Sort A to Z',
    command: 'gc.spread.contextMenu.slicerSortAscend',
    iconClass: 'gc-spread-sortAscend',
  },
  {
    name: 'gc.spread.contextMenu.slicerSortDescend',
    text: 'Sort Z to A',
    command: 'gc.spread.contextMenu.slicerSortDescend',
    iconClass: 'gc-spread-sortDescend',
  },
  {
    name: 'gc.spread.contextMenu.removeSlicer',
    text: 'Remove',
    command: 'gc.spread.contextMenu.removeSlicer',
  },
  {
    name: 'ctxPicturePlaceInCell',
    text: 'Place in Cell',
    command: 'ctxPicturePlaceInCell',
    iconClass: 'picture-place-in-cell',
  },
  {
    name: 'ctxResetPicture',
    text: 'Reset Picture & Size',
    command: 'ctxResetPicture',
    iconClass: 'ctx-picture-reset-picture',
  },
  {
    name: 'ctxChangePicture',
    text: 'Change Picture',
    command: 'ctxChangePicture',
    iconClass: 'ctx-picture-change-picture',
  },
  {
    name: 'groupShape',
    text: 'Group',
    command: 'groupShape',
    iconClass: 'add-shapegroup-icon',
    subMenu: [
      { name: 'shapeGroup', text: 'Group', command: 'shapeGroup' },
      { name: 'shapeUnGroup', text: 'Ungroup', command: 'shapeUnGroup' },
    ],
  },
  {
    name: 'ctxCropPicture',
    text: 'Crop',
    command: 'ctxCropPicture',
    iconClass: 'ctx-thumbnail-picture-shape-crop',
  },
  {
    name: 'ctxBringShapeForwardGroup',
    text: 'Bring Forward',
    command: 'ctxBringShapeForwardGroup',
    iconClass: 'ribbon-button-shape-bring-forward',
    subMenu: [
      {
        name: 'bringShapeForward',
        text: 'Bring Forward',
        command: 'bringShapeForward',
      },
      {
        name: 'bringShapeToFront',
        text: 'Bring To Front',
        command: 'bringShapeToFront',
      },
    ],
  },
  {
    name: 'ctxSendShapeBackwardGroup',
    text: 'Send Backward',
    command: 'ctxSendShapeBackwardGroup',
    iconClass: 'ribbon-button-shape-send-backward',
    subMenu: [
      {
        name: 'sendShapeBackward',
        text: 'Send Backward',
        command: 'sendShapeBackward',
      },
      {
        name: 'sendShapeToBack',
        text: 'Send To Back',
        command: 'sendShapeToBack',
      },
    ],
  },
  {
    name: 'ctxPictureViewAltText',
    text: 'Alt Text',
    command: 'ctxPictureViewAltText',
    iconClass: 'ctx-button-chart-alt-text',
  },
  {
    name: 'formatShapes',
    text: 'Format Shape...',
    command: 'formatShapes',
    iconClass: 'ctx-format-pane',
  },
  {
    name: 'shapeLink',
    text: 'Link...',
    command: 'shapeLink',
    iconClass: 'gc-spread-link',
  },
  {
    name: 'editShapeHyperlink',
    text: 'Edit Hyperlink...',
    command: 'editShapeHyperlink',
    iconClass: 'gc-spread-link',
  },
  {
    name: 'openShapeHyperlink',
    text: 'Open Hyperlink',
    command: 'openShapeHyperlink',
  },
  { name: 'saveAsPicture', text: 'Save as Picture', command: 'saveAsPicture' },
  {
    name: 'removeShapeHyperlink',
    text: 'Remove Hyperlink',
    command: 'removeShapeHyperlink',
    iconClass: 'gc-spread-removeHyperlink',
  },
  {
    name: 'slicerProperty',
    text: 'Size and Properties...',
    command: 'slicerProperty',
    iconClass: 'gc-spread-slicerProperty',
  },
  {
    name: 'contextMenuSlicerSetting',
    text: 'Slicer Settings...',
    command: 'contextMenuSlicerSetting',
    iconClass: 'gc-spread-slicerSetting',
  },
  {
    name: 'editShapeText',
    text: 'Edit Text',
    command: 'editShapeText',
    iconClass: 'gc-spread-shapeEditText-icon',
  },
  {
    name: 'pivotSort',
    text: 'Sort',
    command: 'pivotSort',
    subMenu: [
      { name: 'pivotSortAToZ', text: 'Sort A to Z', command: 'pivotSortAToZ' },
      {
        name: 'pivotTableSortZToA',
        text: 'Sort Z to A',
        command: 'pivotTableSortZToA',
      },
      {
        name: 'pivotSortMoreOptions',
        text: 'More Sort Options...',
        command: 'pivotSortMoreOptions',
      },
    ],
  },
  {
    name: 'pivotTableAutoFitColumn',
    text: 'Auto Fit Column',
    command: 'pivotTableAutoFitColumn',
    iconClass: 'gc-spread-pivotTableAutoFit',
  },
  {
    name: 'pivotTableContextMenuRefresh',
    text: 'Refresh',
    command: 'pivotTableContextMenuRefresh',
    iconClass: 'gc-spread-pivotRefresh',
  },
  {
    name: 'removeField',
    text: 'Remove {0}',
    command: 'removeField',
    iconClass: 'gc-spread-removeField',
  },
  {
    name: 'removePivotGrandTotal',
    text: 'Remove GrandTotal',
    command: 'removePivotGrandTotal',
  },
  {
    name: 'updatePivotValueFieldCmd',
    text: 'Summarize Values By',
    command: 'updatePivotValueFieldCmd',
    subMenu: [
      {
        name: 'pivotTableSummarizeValuesBySum',
        text: 'Sum',
        command: 'pivotTableSummarizeValuesBySum',
      },
      {
        name: 'pivotTableSummarizeValuesByCount',
        text: 'Count',
        command: 'pivotTableSummarizeValuesByCount',
      },
      {
        name: 'pivotTableSummarizeValuesByAverage',
        text: 'Average',
        command: 'pivotTableSummarizeValuesByAverage',
      },
      {
        name: 'pivotTableSummarizeValuesByMax',
        text: 'Max',
        command: 'pivotTableSummarizeValuesByMax',
      },
      {
        name: 'pivotTableSummarizeValuesByMin',
        text: 'Min',
        command: 'pivotTableSummarizeValuesByMin',
      },
      {
        name: 'pivotTableSummarizeValuesByProduct',
        text: 'Product',
        command: 'pivotTableSummarizeValuesByProduct',
      },
      {
        name: 'pivotTableSummarizeValuesMoreOptions',
        text: 'More Options...',
        command: 'pivotTableSummarizeValuesMoreOptions',
      },
    ],
  },
  {
    name: 'pivotTableShowValueAs',
    text: 'Show Value as',
    command: 'pivotTableShowValueAs',
    subMenu: [
      {
        name: 'pivotTableShowValueAsNoCalculation',
        text: 'No Calculation',
        command: 'pivotTableShowValueAsNoCalculation',
      },
      {
        name: 'pivotTableShowValueAsPercentOfGrandTotal',
        text: '% of Grand Total',
        command: 'pivotTableShowValueAsPercentOfGrandTotal',
      },
      {
        name: 'pivotTableShowValueAsPercentOfColumnTotal',
        text: '% of Column Total',
        command: 'pivotTableShowValueAsPercentOfColumnTotal',
      },
      {
        name: 'pivotTableShowValueAsPercentOfRowTotal',
        text: '% of Row Total',
        command: 'pivotTableShowValueAsPercentOfRowTotal',
      },
      {
        name: 'pivotTableShowValueAsPercentOf',
        text: '% Of...',
        command: 'pivotTableShowValueAsPercentOf',
      },
      {
        name: 'pivotTableShowValueAsParentRowTotal',
        text: '% of Parent Row Total',
        command: 'pivotTableShowValueAsParentRowTotal',
      },
      {
        name: 'pivotTableShowValueAsParentColumnTotal',
        text: '% of Parent Column Total',
        command: 'pivotTableShowValueAsParentColumnTotal',
      },
      {
        name: 'pivotTableShowValueAsParentTotal',
        text: '% of Parent Total...',
        command: 'pivotTableShowValueAsParentTotal',
      },
      {
        name: 'pivotTableShowValueAsDifferenceFrom',
        text: 'Difference From...',
        command: 'pivotTableShowValueAsDifferenceFrom',
      },
      {
        name: 'pivotTableShowValueAsPercentDifferenceFrom',
        text: '% Difference From...',
        command: 'pivotTableShowValueAsPercentDifferenceFrom',
      },
      {
        name: 'pivotTableShowValueAsRunningTotalIn',
        text: 'Running Total In...',
        command: 'pivotTableShowValueAsRunningTotalIn',
      },
      {
        name: 'pivotTableShowValueAsPercentRunningTotalIn',
        text: '% Running Total In...',
        command: 'pivotTableShowValueAsPercentRunningTotalIn',
      },
      {
        name: 'pivotTableShowValueAsRankSmallestToLargest',
        text: 'Rank Smallest to Largest...',
        command: 'pivotTableShowValueAsRankSmallestToLargest',
      },
      {
        name: 'pivotTableShowValueAsRankLargestToSmallest',
        text: 'Rank Largest to Smallest...',
        command: 'pivotTableShowValueAsRankLargestToSmallest',
      },
      {
        name: 'pivotTableShowValueAsIndex',
        text: 'Index',
        command: 'pivotTableShowValueAsIndex',
      },
      {
        name: 'pivotTableShowValueAsMoreOptions',
        text: 'More Options...',
        command: 'pivotTableShowValueAsMoreOptions',
      },
    ],
  },
  {
    name: 'pivotTableFilter',
    text: 'Filter',
    command: 'pivotTableFilter',
    subMenu: [
      {
        name: 'contextMenuClearCommand',
        text: 'Clear Filter From {0}',
        command: 'contextMenuClearCommand',
      },
      {
        name: 'pivotTableKeepOnlySelectedItems',
        text: 'Keep Only Selected Items',
        command: 'pivotTableKeepOnlySelectedItems',
      },
      {
        name: 'pivotTableHideSelectedItems',
        text: 'Hide Selected Items',
        command: 'pivotTableHideSelectedItems',
      },
      {
        name: 'pivotTableTop10',
        text: 'Top 10...',
        command: 'pivotTableTop10',
      },
      {
        name: 'createDialogForLabelFilter',
        text: 'Label Filters...',
        command: 'createDialogForLabelFilter',
      },
      {
        name: 'createDialogForValueFilter',
        text: 'Value Filters...',
        command: 'createDialogForValueFilter',
      },
    ],
  },
  {
    name: 'pivotShowSubtotal',
    text: 'Subtotal {0}',
    command: 'pivotShowSubtotal',
  },
  {
    name: 'pivotExpandOrCollapse',
    text: 'Expand/Collapse',
    command: 'pivotExpandOrCollapse',
    subMenu: [
      { name: 'pivotExpand', text: 'Expand', command: 'pivotExpand' },
      { name: 'pivotCollapse', text: 'Collapse', command: 'pivotCollapse' },
      {
        name: 'pivotExpandEntireField',
        text: 'Expand Entire Field',
        command: 'pivotExpandEntireField',
      },
      {
        name: 'pivotCollapseEntireField',
        text: 'Collapse Entire Field',
        command: 'pivotCollapseEntireField',
      },
    ],
  },
  {
    name: 'openPivotGroupDialog',
    text: 'Group...',
    command: 'openPivotGroupDialog',
    iconClass: 'gc-spread-pivotTableGroup',
  },
  {
    name: 'pivotTableContextMenuUnGroup',
    text: 'Ungroup...',
    command: 'pivotTableContextMenuUnGroup',
    iconClass: 'gc-spread-pivotTableUnGroup',
  },
  {
    name: 'pivotShowDetails',
    text: 'Show Details',
    command: 'pivotShowDetails',
    iconClass: 'gc-spread-pivotShowDetails',
  },
  {
    name: 'openValueFieldSettingDialogCmd',
    text: 'Value Field Settings...',
    command: 'openValueFieldSettingDialogCmd',
    iconClass: 'gc-spread-openValueFieldSettingDialogCmd',
  },
  {
    name: 'pivotTableContextMenuOptions',
    text: 'PivotTable Options...',
    command: 'pivotTableContextMenuOptions',
  },
  {
    name: 'showFieldList',
    text: 'Show Field List',
    command: 'showFieldList',
    iconClass: 'gc-spread-showFieldList',
  },
  {
    name: 'hideFieldList',
    text: 'Hide Field List',
    command: 'hideFieldList',
    iconClass: 'gc-spread-hideFieldList',
  },
];
