import type { MenuItemData } from './features/context-menu.ts';
import { decodeTSV } from './interaction-clipboard-text.ts';
import { HideRowFilter } from './features/filters.ts';
import { Range } from './primitives.ts';
import { notImplemented } from './not-implemented.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionMenuCommandMethods = {
  menuCommand(item: MenuItemData, options: unknown, event: MouseEvent): void {
    const wb = this.view.workbook,
      s = this.view.sheet!,
      range = s.getSelections().at(-1)!;
    const action = item.name?.replace('gc.spread.', '') ?? '';
    if (typeof item.command === 'function') {
      item.command(wb, options);
      return;
    }
    if (item.command && Object.hasOwn(wb.commandManager(), item.command)) {
      wb.commandManager().execute({
        cmd: item.command,
        sheetName: s.name(),
        commandOptions: options,
      });
      return;
    }
    switch (action) {
      case 'copy':
        document.execCommand('copy');
        return;
      case 'cut':
        document.execCommand('cut');
        return;
      case 'pasteFormula':
      case 'pasteFormatting':
      case 'pasteValuesFormatting':
      case 'pasteFormulaFormatting':
        this.pasteSpecial(action);
        return;
      case 'pasteAll':
      case 'pasteValues':
        if (this.clipboard)
          this.pasteValues(
            this.clipboard.values.map((row) =>
              row.map((v) => (v == null ? '' : String(v))),
            ),
            undefined,
            undefined,
            this.clipboard.text,
          );
        else
          void navigator.clipboard
            ?.readText()
            .then((text) =>
              this.pasteValues(decodeTSV(text), undefined, undefined, text),
            );
        return;
      case 'clearContents':
        this.clearValues();
        return;
      case 'insertRows':
        s.addRows(Math.max(0, range.row), Math.max(1, range.rowCount));
        return;
      case 'insertColumns':
        s.addColumns(Math.max(0, range.col), Math.max(1, range.colCount));
        return;
      case 'deleteRows':
        s.deleteRows(Math.max(0, range.row), Math.max(1, range.rowCount));
        return;
      case 'deleteColumns':
        s.deleteColumns(Math.max(0, range.col), Math.max(1, range.colCount));
        return;
      case 'hideRows':
      case 'unhideRows':
        for (
          let r = Math.max(0, range.row - (action === 'unhideRows' ? 1 : 0));
          r < range.row + range.rowCount + (action === 'unhideRows' ? 1 : 0);
          r++
        )
          s.setRowVisible(r, action === 'unhideRows');
        return;
      case 'hideColumns':
      case 'unhideColumns':
        for (
          let c = Math.max(0, range.col - (action === 'unhideColumns' ? 1 : 0));
          c < range.col + range.colCount + (action === 'unhideColumns' ? 1 : 0);
          c++
        )
          s.setColumnVisible(c, action === 'unhideColumns');
        return;
      case 'insertSheet':
        wb.addSheet(wb.getActiveSheetIndex());
        return;
      case 'deleteSheet':
        if (wb.getSheetCount() > 1) wb.removeSheet(wb.getActiveSheetIndex());
        return;
      case 'startEditSheetName':
        this.renameTab(event);
        return;
      case 'hideSheet':
        if (wb.sheets.filter((sheet) => sheet.visible()).length > 1) {
          s.visible(false);
          wb.setActiveSheetIndex(
            wb.sheets.findIndex((sheet) => !!sheet.visible()),
          );
        }
        return;
      case 'unhideSheet':
        this.sheetList(true);
        return;
      case 'filter': {
        const used = s._usedRange();
        const filter = new HideRowFilter(
          new Range(0, 0, used.row + 1, used.col + 1),
        );
        s.rowFilter(filter);
        return;
      }
      case 'sortAscend':
      case 'sortDescend': {
        const used = s._usedRange();
        s.sortRange(0, 0, used.row + 1, used.col + 1, true, [
          {
            index: s.getActiveColumnIndex(),
            ascending: action === 'sortAscend',
          },
        ]);
        return;
      }
      case 'insertComment':
        this.commentUi.insertComment();
        return;
      case 'editComment':
        this.commentUi.editComment();
        return;
      case 'deleteComment':
        this.commentUi.commit();
        s.comments.remove(s.getActiveRowIndex(), s.getActiveColumnIndex());
        return;
      case 'toggleComment':
        this.commentUi.toggleComments();
        return;
      case 'insertThreadedComment':
      case 'replyToThreadedComment':
        this.commentUi.openThread();
        return;
      case 'deleteThreadedComment':
        this.commentUi.deleteThread();
        return;
      default:
        notImplemented(`ContextMenu.${item.command ?? action}`);
    }
  },
  closeMenu(): void {
    this.menu?.remove();
    this.menu = undefined;
    if (document.activeElement === document.body) this.focusKeyboard();
  },
} satisfies ThisType<InteractionState>;
