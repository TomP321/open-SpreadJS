import { Range } from './primitives.ts';
import { compactMenu, renderMenu } from './features/context-menu.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionContextMenuMethods = {
  contextMenu(event: MouseEvent): void {
    // TASK 138 (`f-shift-f10`/`f-ctx-key`, Windows): Chrome turns Shift+F10 and the Menu key into a
    // `contextmenu` DOM event with NO mouse state (button 0, no buttons pressed). The trial ignores
    // those (no menu, selection untouched — measured on `?side=official&platform=win`), so only a
    // real right-click (button 2) may open the grid menu.
    if (event.button !== 2 && event.buttons === 0) return;
    const wb = this.view.workbook;
    if (!wb.options.allowContextMenu || this.editing) return;
    event.preventDefault();
    this.closeMenu();
    const { x, y } = this.point(event),
      tab = this.tabHit(event.clientX, event.clientY);
    const rootPoint = this.rootPoint(event);
    if (tab && tab.index >= 0) wb.setActiveSheetIndex(tab.index);
    const s = this.view.sheet!,
      hit = this.hit(event);
    if (
      !tab &&
      hit &&
      !s.getSelections().some((range) => range.contains(hit.row, hit.col))
    ) {
      if (hit.row < 0 || hit.col < 0)
        s._setUserSelections(
          [
            new Range(
              hit.row,
              hit.col,
              hit.row < 0 ? -1 : 1,
              hit.col < 0 ? -1 : 1,
            ),
          ],
          Math.max(0, hit.row),
          Math.max(0, hit.col),
        );
      // TASK 143 (Mac mouse battery `m-rightclick`, also confirmed on `?platform=win`): the trial's
      // right-click selection change runs the click pattern — EnterCell BEFORE the selection pair.
      else s._userSetActiveCell(hit.row, hit.col, 'click');
    }
    let area: 'sheetTab' | 'corner' | 'colHeader' | 'rowHeader' | 'viewport';
    switch (true) {
      case !!tab:
        area = 'sheetTab';
        break;
      case !hit || (hit.row < 0 && hit.col < 0):
        area = 'corner';
        break;
      case !!hit && hit.row < 0:
        area = 'colHeader';
        break;
      case !!hit && hit.col < 0:
        area = 'rowHeader';
        break;
      default:
        area = 'viewport';
    }
    const table =
      hit && hit.row >= 0 && hit.col >= 0
        ? s.tables.find(hit.row, hit.col)
        : null;
    const comment = s.comments.get(
      s.getActiveRowIndex(),
      s.getActiveColumnIndex(),
    );
    const thread = s.threadedComments.get(
      s.getActiveRowIndex(),
      s.getActiveColumnIndex(),
    );
    const excluded = new Set([
      'gc.spread.pasteSpecial',
      'gc.spread.paste',
      'gc.spread.ganttSheetPaste',
      'gc.spread.insertCopiedCells',
      'gc.spread.insertCutCells',
      'gc.spread.rowHeaderinsertCopiedCells',
      'gc.spread.rowHeaderinsertCutCells',
      'gc.spread.colHeaderinsertCopiedCells',
      'gc.spread.colHeaderinsertCutCells',
      'gc.spread.pinRows',
      'gc.spread.pinColumns',
      'gc.spread.colHeadermodifyColumn',
      'gc.spread.colHeaderremoveColumn',
      'gc.spread.colHeadersetPrimaryKey',
      'gc.spread.rowHeaderpromote',
      'gc.spread.rowHeaderdemote',
      'gc.spread.rowHeadermoveUp',
      'gc.spread.rowHeadermoveDown',
      'gc.spread.rowHeaderaddAfter',
      'gc.spread.rowHeaderaddBefore',
      'gc.spread.rowHeaderaddAbove',
      'gc.spread.rowHeaderaddBelow',
    ]);
    const menu = wb.contextMenu;
    const items = compactMenu(
      menu.menuData
        .filter((item) => {
          if (
            item.visible === false ||
            excluded.has(item.name ?? '') ||
            item.name?.startsWith('reportSheet')
          )
            return false;
          if (
            /colHeader(?:expand|collapse)/.test(item.name ?? '') &&
            s.columnOutlines.getMaxLevel() < 0
          )
            return false;
          if (item.type === 'separator') return true;
          if (
            [
              'gc.spread.editComment',
              'gc.spread.deleteComment',
              'gc.spread.toggleComment',
            ].includes(item.name ?? '') &&
            !comment
          )
            return false;
          if (
            item.name === 'gc.spread.insertComment' &&
            (comment || thread || area === 'corner')
          )
            return false;
          if (
            item.name === 'gc.spread.insertThreadedComment' &&
            (thread || comment || area === 'corner')
          )
            return false;
          if (
            [
              'gc.spread.replyToThreadedComment',
              'gc.spread.deleteThreadedComment',
            ].includes(item.name ?? '') &&
            !thread
          )
            return false;
          return (
            !item.workArea ||
            item.workArea.includes(area) ||
            (!!table && item.workArea.includes('table'))
          );
        })
        .map((item) =>
          item.name === 'gc.spread.unhideSheet'
            ? { ...item, disable: !wb.sheets.some((sheet) => !sheet.visible()) }
            : { ...item },
        ),
    );
    let hitInfo;
    if (tab)
      hitInfo = {
        tabStripHitInfo: {
          sheetTab: {
            sheetName: s.name(),
            sheetIndex: wb.getActiveSheetIndex(),
          },
        },
        x,
        y,
      };
    else {
      let hitTestType;
      switch (area) {
        case 'corner':
          hitTestType = 0;
          break;
        case 'colHeader':
          hitTestType = 1;
          break;
        case 'rowHeader':
          hitTestType = 2;
          break;
        default:
          hitTestType = 3;
      }
      hitInfo = {
        worksheetHitInfo: {
          x,
          y,
          row: Math.max(0, hit?.row ?? 0),
          col: Math.max(0, hit?.col ?? 0),
          rowViewportIndex: hit && hit.row < 0 ? -1 : 1,
          colViewportIndex: hit && hit.col < 0 ? -1 : 1,
          hitTestType,
        },
        x,
        y,
      };
    }
    if (menu.onOpenMenu(menu.menuData, items, hitInfo, wb)) return;
    const root = renderMenu(menu, items, (item, host, e) => {
      const options = menu.menuView.getCommandOptions(item, host, e);
      this.closeMenu();
      this.menuCommand(item, options, event);
    });
    if (tab) root.classList.add('sheetsmith-tab-menu');
    this.view.root.append(root);
    this.menu = root;
    // The trial right-aligns the menu to the cursor when it would overflow the host, and lets tab menus reach 13px past the strip edge.
    const menuWidth = root.offsetWidth;
    const left =
      rootPoint.x + menuWidth > this.view.width
        ? Math.max(0, rootPoint.x - menuWidth + 4)
        : rootPoint.x;
    root.style.left = `${Math.max(0, left)}px`;
    root.style.top = `${Math.max(0, Math.min(rootPoint.y, (tab ? this.view.viewHeight + this.view.viewportY + 12 : this.view.height) - root.offsetHeight))}px`;
    root.focus();
  },
} satisfies ThisType<InteractionState>;
