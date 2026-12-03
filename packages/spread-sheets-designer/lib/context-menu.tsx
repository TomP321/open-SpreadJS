/* The gri placement, the object (shape/chart)
 * menu and the sheet-tab menu with its Tab Color / Tab Position flyouts.
 * The item DATA is built in context-menu-items.ts; this file only renders. */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import { internals, shapesOf } from './core-internals.ts';
import type { GC } from '@mescius/spread-sheets';
import { DesignerIcon } from './icons.tsx';
import { buildContextItems, applyMenuData, deleteSheetAt, hideSheetOfTab, insertSheetAt } from './context-menu-items.ts';
import { placeMenu, placeSubmenu } from './menu-placement.ts';
import { resolveText } from './resolve.ts';

/** TASK 87: labels built as `${'`'}${'${res.contextMenu.<key>'}${'`'}` placeholders resolve at render. */
const cm = (key: string): string => `\${res.contextMenu.${key}}`;
import { type HostableObject } from './app-helpers.ts';
import { tabThemeBases, tabThemeNames, tabThemeTints, tabSwatchColor } from './ribbon/colors.ts';

type ContextItem = import('./context-menu-items.ts').ContextItem;
export function DesignerContextMenu(): React.ReactElement {
  const d = useDesigner();
  /** TASK 87: display text for builder labels / inline literals. */
  const tr = (value: string, fallback = ''): string => resolveText(value, d.resources) || fallback;
  useDesignerVersion();
  const menu = d.contextMenu!;
  const host = d.host.getBoundingClientRect();
  const menuRef = useRef<HTMLDivElement>(null);
  const tabColorRef = useRef<HTMLDivElement>(null);
  const [tabPositionOpen, setTabPositionOpen] = useState(false);
  const [tabColorOpen, setTabColorOpen] = useState(false);
  useLayoutEffect(() => {
    const element = menuRef.current;
    if (!element) return;
    // Official placement: open at the pointer, flip left/up when it would overflow and
    // clamp the flipped top to the grid-host top so tall menus are never clipped.
    const bounds = { innerWidth: window.innerWidth, innerHeight: window.innerHeight, minTop: d.sheetHost.getBoundingClientRect().top };
    const place = placeMenu(menu.x, menu.y, element.offsetWidth, element.offsetHeight, bounds);
    element.style.left = `${place.left - host.left}px`;
    element.style.top = `${place.top - host.top}px`;
  }, [menu.x, menu.y, menu.kind, host.left, host.top]);
  useLayoutEffect(() => {
    const element = tabColorRef.current;
    const anchor = element?.offsetParent as HTMLElement | null;
    if (!element || !anchor || !tabColorOpen) return;
    const anchorBox = anchor.getBoundingClientRect();
    const height = element.getBoundingClientRect().height;
    const statusBar = document.querySelector('.gc-statusbar-statusitem-container');
    const bottom = statusBar ? statusBar.getBoundingClientRect().top : window.innerHeight - 22;
    element.style.top = `${Math.min(anchorBox.top - 3, bottom - Math.floor(height)) - anchorBox.top}px`;
  }, [tabColorOpen]);
  const [shapeSub, setShapeSub] = useState<string | null>(null);
  const [subOpen, setSubOpen] = useState<string | null>(null);
  // TASK 121: keyboard navigation of the context menu, as measured on the trial: while the menu
  // is open its document-level keydown handler (capture, so the grid never sees the keystroke)
  // moves a highlight with ArrowUp/Down/Home/End, opens a submenu on ArrowRight / Enter, closes
  // it on ArrowLeft, executes the highlighted item on Enter and closes the menu on Escape. The
  // sheet keeps DOM focus (the trial keeps it there too) — the highlight is a class on the item.
  const [hl, setHl] = useState(-1);
  const [subHl, setSubHl] = useState(-1);
  const onKeyRef = useRef<(event: KeyboardEvent) => void>(() => { /* replaced during render */ });
  // Submenus use the same placement rule as the main menu (TASK 9): measured, not guessed.
  useLayoutEffect(() => {
    const root = menuRef.current;
    if (!root) return;
    const bounds = { innerWidth: window.innerWidth, innerHeight: window.innerHeight, minTop: d.sheetHost.getBoundingClientRect().top };
    for (const sub of Array.from(root.querySelectorAll<HTMLElement>('.gc-designer-context-submenu:not(.gc-tab-color-menu)'))) {
      const item = sub.offsetParent as HTMLElement | null;
      if (!item) continue;
      const box = item.getBoundingClientRect();
      const place = placeSubmenu(box.right, box.top, sub.offsetWidth, sub.offsetHeight, bounds);
      sub.classList.toggle('gc-designer-context-submenu-left', place.flipLeft);
      // The trial raises the submenu box by its own 1px top border, so the first submenu
      // item lines up with the anchor item's top edge (measured: container 524 vs item 525).
      sub.style.top = `${place.top - box.top - 1}px`;
    }
  }, [subOpen, shapeSub, tabPositionOpen, menu.x, menu.y, menu.kind]);
  const close = (): void => { d.contextMenu = null; d.invalidate(); };
  useEffect(() => {
    // Pointer events in the capture phase: the grid cancels its pointerdown, which suppresses the
    // compatibility mousedown, so a mousedown listener never saw clicks on the cells.
    const onDown = (event: PointerEvent): void => {
      const target = event.target as HTMLElement;
      if (target.closest('.gc-designer-context-menu')) return;
      close();
      // Trial-observed: a left click on the grid only dismisses the menu; the selection stays.
      const host = d.getWorkbook().getHost();
      if (event.button === 0 && host && host.contains(target)) { event.stopPropagation(); event.preventDefault(); }
    };
    const onKey = (event: KeyboardEvent): void => { onKeyRef.current(event); };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('pointerdown', onDown, true); document.removeEventListener('keydown', onKey, true); };
  }, []);
  const run = (action: () => void): void => { action(); close(); };
  // Installs this render's key handler for the given item lists (see the TASK 121 note above).
  const installNav = (navItems: ContextItem[], openSub: (item: ContextItem) => void, closeSub: () => void, subItems: (ContextItem | import('./context-menu-items.ts').ContextSubItem)[] | null): void => {
    const top = navItems.filter((item) => !item.disabled);
    const sub = subItems ? subItems.filter((item) => !item.disabled) : null;
    onKeyRef.current = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      if (target && typeof target.closest === 'function' && target.closest('input,textarea,[contenteditable="true"]')) return;
      const stop = (): void => { event.preventDefault(); event.stopPropagation(); };
      if (event.key === 'Escape') { stop(); close(); return; }
      const list = sub ?? top;
      const index = sub ? subHl : hl;
      const setIndex = sub ? setSubHl : setHl;
      switch (event.key) {
        case 'ArrowDown': case 'ArrowUp': {
          stop();
          const dir = event.key === 'ArrowDown' ? 1 : -1;
          setIndex(list.length ? (index < 0 ? (dir > 0 ? 0 : list.length - 1) : (index + dir + list.length) % list.length) : -1);
          break;
        }
        case 'Home':
          stop();
          if (list.length) setIndex(0);
          break;
        case 'End':
          stop();
          if (list.length) setIndex(list.length - 1);
          break;
        case 'ArrowRight': {
          if (sub) break;
          const item = top[hl];
          if (item && 'submenu' in item && item.submenu) { stop(); openSub(item); setSubHl(-1); }
          break;
        }
        case 'ArrowLeft':
          if (sub) { stop(); closeSub(); setSubHl(-1); }
          break;
        case 'Enter': case ' ': {
          stop();
          const item = (sub ?? top)[sub ? subHl : hl];
          if (!item) break;
          if (!sub && 'submenu' in item && item.submenu) { openSub(item); setSubHl(0); }
          else run(item.action ?? (() => undefined));
          break;
        }
        default:
          break;
      }
    };
  };
  const sheet = d.getWorkbook().getActiveSheet();
  // TASK 110: the Tab Color flyout writes the sheet of the CLICKED tab.
  const tabTarget = menu.kind === 'tab' ? (menu.tabIndex !== undefined ? d.getWorkbook().sheets[menu.tabIndex] ?? sheet : sheet) : sheet;
  const tabBases = tabThemeBases(tabTarget);
  /* TASK 157 item 2 (`.probe/t157/k65-tabcolor-single.mjs`, 19.2.5 trial): picking a swatch stores
   * the theme name (`"Accent 1"`; a tinted cell stores the tinted name, a standard one its hex) in
   * the sheet JSON under `sheetTabColor` and records `Designer.setSheetTabColor` (undoable). */
  const setTabColor = (color: string): void => {
    d.runUndoable('setSheetTabColor', { sheetName: tabTarget.name(), color });
    close();
  };
  if (menu.kind === 'shape' || menu.kind === 'chart') {
    const allObjects: HostableObject[] = [...sheet.floatingObjects.all(), ...sheet.pictures.all(), ...shapesOf(sheet).all(), ...sheet.charts.all()];
    let entries: ContextItem[];
    if (menu.kind === 'chart') {
      entries = buildContextItems(d, menu);
    } else {
    const shape: HostableObject | undefined = shapesOf(sheet).all().find((item) => item.name() === menu.objectName)
      ?? [...sheet.floatingObjects.all(), ...sheet.pictures.all()].find((item) => item.name() === menu.objectName);
    const selectedName = menu.objectName ?? '';
    const selectOnly = (): void => { for (const item of allObjects) item.isSelected(item.name() === selectedName); };
    const name = String(shape?.name() ?? '');
    const isPicture = (shape as { typeName?: string } | undefined)?.typeName === '1' || (shape as { isPicture?(): boolean } | undefined)?.isPicture?.();
    void name;
    // The trial leaves Bring/Send Backward enabled on object menus.
    const shapeItems: ContextItem[] = [
      { id: 'cutShapes', label: cm('cut'), menuName: 'contextMenuCutShapes', icon: 'ribbon-button-cut', action: () => { selectOnly(); d.executeShapeCommand('contextMenuCutShapes'); } },
      { id: 'copyShapes', label: cm('copy'), menuName: 'contextMenuCopyShapes', icon: 'ribbon-button-copy', action: () => { selectOnly(); d.executeShapeCommand('contextMenuCopyShapes'); } },
    ];
    if (isPicture) shapeItems.push(
      { id: 'picturePlaceInCell', label: cm('placeInCell'), menuName: 'ctxPicturePlaceInCell', icon: 'ribbon-button-picture-in-cell', action: () => { selectOnly(); d.executeSpecial('placeInCells', null); } },
      { id: 'resetPicture', label: cm('resetPictureSize'), menuName: 'ctxResetPicture', icon: 'ribbon-button-picture', action: () => { (shape as { resetSize?(): void } | undefined)?.resetSize?.(); d.invalidate(); } },
      { id: 'changePicture', label: cm('changePicture'), menuName: 'ctxChangePicture', icon: 'ribbon-button-picture', action: () => { void d.placePicture('over'); } },
    );
    shapeItems.push(
      { id: 'shapeGroup', label: cm('group'), menuName: 'groupShape', icon: 'ribbon-button-shape-group',
        submenu: [
          { label: cm('group'), menuName: 'shapeGroup', icon: 'ribbon-button-shape-group', action: () => { selectOnly(); d.executeShapeCommand('shapeGroup'); }, disabled: d.selectedShapeCount() < 2 },
          { label: cm('ungroup'), menuName: 'shapeUnGroup', icon: 'ribbon-button-shape-ungroup', action: () => { selectOnly(); d.executeShapeCommand('shapeUnGroup'); }, disabled: !(shape as { groupId?(): string | null } | undefined)?.groupId?.() },
        ], action: () => undefined },
      { id: 'bringShapeForward', label: cm('bringForward'), menuName: 'ctxBringShapeForwardGroup', icon: 'ribbon-button-shape-bring-forward',
        submenu: [
          { label: cm('bringForward'), menuName: 'bringShapeForward', icon: 'context-sub-bring-forward', action: () => { selectOnly(); d.executeShapeCommand('bringShapeForward'); } },
          { label: cm('bringToFront'), menuName: 'bringShapeToFront', icon: 'context-sub-bring-to-front', action: () => { selectOnly(); d.executeShapeCommand('bringShapeToFront'); } },
        ], action: () => undefined },
      { id: 'sendShapeBackward', label: cm('sendBackward'), menuName: 'ctxSendShapeBackwardGroup', icon: 'ribbon-button-shape-send-backward',
        submenu: [
          { label: cm('sendBackward'), menuName: 'sendShapeBackward', icon: 'context-sub-send-backward', action: () => { selectOnly(); d.executeShapeCommand('sendShapeBackward'); } },
          { label: cm('sendToBack'), menuName: 'sendShapeToBack', icon: 'context-sub-send-to-back', action: () => { selectOnly(); d.executeShapeCommand('sendShapeToBack'); } },
        ], action: () => undefined },
      { id: 'formatShapes', label: cm('formatShape'), menuName: 'formatShapes', icon: 'ribbon-button-format-pane', action: () => { selectOnly(); d._formatShapePanel = name; d.invalidate(); } },
      { id: 'editShapeHyperlink', label: cm('link'), menuName: 'shapeLink', icon: 'ribbon-button-hyperlink', action: () => { selectOnly(); d.showShapeLinkDialog(); } },
      { id: 'saveAsPicture', label: cm('saveAsPicture'), menuName: 'saveAsPicture', icon: 'ribbon-button-save-as-picture', action: () => { selectOnly(); d.saveShapeAsPicture(); } },
      { id: 'editShapeText', label: cm('editText'), menuName: 'editShapeText', action: () => { selectOnly(); d.executeShapeCommand('editShapeText'); } },
    );
    entries = applyMenuData(d, shapeItems);
    }
    if (menu.kind === 'chart') entries = applyMenuData(d, entries);
    const shapeNav = entries.filter((item) => !item.separator);
    const shapeSubItems = shapeSub ? entries.find((item) => item.id === shapeSub)?.submenu ?? null : null;
    installNav(shapeNav, (item) => setShapeSub(item.id), () => setShapeSub(null), shapeSubItems);
    const shapeEnabled = shapeNav.filter((item) => !item.disabled);
    const shapeSubEnabled = shapeSubItems ? shapeSubItems.filter((item) => !item.disabled) : null;
    return (
      <div ref={menuRef} className="gc-designer-context-menu gc-designer-ribbon-dropdown gc-designer-context-menu-shape gc-ui-contextmenu-container ui-widget" style={{ left: menu.x - host.left, top: menu.y - host.top, width: 190, maxHeight: 'none', overflow: 'visible', zIndex: 12000 }} role="menu" onContextMenu={(event) => event.preventDefault()}>
        {entries.map((item) => item.separator
          ? <div key={item.id} className="gc-designer-ribbon-separator-horizontal" />
          : (
            <div key={item.id} className={`gc-ui-contextmenu-menuitem gc-designer-context-item${item.disabled ? ' gc-designer-ribbon-list-item-disabled' : ''}${!item.disabled && hl >= 0 && shapeEnabled[hl] === item ? ' gc-designer-context-item-active' : ''}`} data-command={`contextMenu.${item.id}`}
              onMouseEnter={() => { setShapeSub(item.submenu ? item.id : null); setHl(shapeEnabled.indexOf(item)); setSubHl(-1); }}
              onClick={() => { if (!item.disabled) { if (item.submenu) setShapeSub(item.id); else run(item.action!); } }}>
              <div className="gc-ui-contextmenu-menuitem-content gc-ui-contextmenu-executable" role="menuitem" aria-disabled={item.disabled || undefined}>
                {item.icon && <span className="gc-ui-contextmenu-icon"><DesignerIcon className={item.icon} size={16} /></span>}
                <span data-label={tr(item.label)} className="gc-ui-contextmenu-text">{tr(item.label)}</span>
                {item.submenu && <span className="gc-designer-context-arrow" aria-hidden="true" />}
              </div>
              {item.submenu && shapeSub === item.id && (
                <div className="gc-designer-ribbon-dropdown gc-designer-context-submenu gc-ui-contextmenu-container ui-widget" style={{ maxHeight: 'none', overflow: 'visible' }} role="menu" onClick={(event) => event.stopPropagation()}>
                  {item.submenu.map((sub) => (
                    <div key={sub.label} className={`gc-ui-contextmenu-menuitem gc-designer-context-item${sub.disabled ? ' gc-designer-ribbon-list-item-disabled' : ''}${shapeSubEnabled && !sub.disabled && shapeSubEnabled[subHl] === sub ? ' gc-designer-context-item-active' : ''}`}
                      onMouseEnter={() => setSubHl(shapeSubEnabled ? shapeSubEnabled.indexOf(sub) : -1)}
                      onClick={() => { if (!sub.disabled) { close(); sub.action(); } }}><div className="gc-ui-contextmenu-menuitem-content gc-ui-contextmenu-executable" role="menuitem" aria-disabled={sub.disabled || undefined}>{sub.icon ? <span className="gc-designer-context-sub-icon gc-ui-contextmenu-icon"><DesignerIcon className={sub.icon} size={16} /></span> : <span className="gc-designer-context-sub-icon gc-ui-contextmenu-icon" />}<span data-label={tr(sub.label)} className="gc-ui-contextmenu-text">{tr(sub.label)}</span></div></div>
                  ))}
                </div>
              )}
            </div>
          ))}
      </div>
    );
  }
  let items: ContextItem[];
  if (menu.kind === 'tab') {
    const structureLocked = d.workbookStructureProtected;
    const wb = d.getWorkbook();
    // TASK 110 (measured on the trial with clicked tab ≠ active sheet): Insert/Delete/Rename/
    // Move-or-Copy/Protect/Tab Color/Hide/Tag all apply to the CLICKED tab; Insert lands the new
    // sheet before it and activates it; an empty-strip right-click keeps the active sheet as target.
    const targetIndex = (): number => (menu.tabIndex !== undefined ? menu.tabIndex : wb.getSheetIndex(wb.getActiveSheet().name()));
    const target = () => wb.sheets[Math.max(0, targetIndex())] ?? wb.getActiveSheet();
    const renameInline = (): void => {
      // Official tab-menu Rename opens the SAME inline editor as a tab double-click: an
      // `input.gc-sheetTabEditor` over the tab. Trigger the core editor by double-clicking the
      // target tab's slot on the strip.
      const view = internals(target())._view?.();
      const hits = (view as { tabHits?: { x: number; width: number; index: number }[] } | undefined)?.tabHits;
      const tabs = (view as { tabs?: HTMLElement } | undefined)?.tabs;
      const hit = hits?.find((h) => h.index === targetIndex());
      if (!tabs || !hit) return;
      const rect = tabs.getBoundingClientRect();
      const x = rect.left + hit.x + hit.width / 2, y = rect.top + 14;
      const fire = (t: string, detail: number): void => {
        const init = { bubbles: true, cancelable: true, clientX: x, clientY: y, view: window, button: 0, buttons: 1, pointerId: 1, which: 1, detail };
        if (t !== 'dblclick') tabs.dispatchEvent(new PointerEvent('pointer' + t, init));
        tabs.dispatchEvent(new MouseEvent(t, init));
      };
      fire('mousedown', 1); fire('mouseup', 1); fire('click', 1); fire('dblclick', 2);
    };
    items = applyMenuData(d, [
      /* TASK 157 item 2 (`.probe/t157/k69-tabs-full.mjs`, `k70-tabs-history.mjs`, 19.2.5 trial):
       * the tab menu's structure ops (Insert/Delete/Hide/Unhide/Move or Copy) CLEAR the workbook
       * undo stack — a previously recorded `renameSheet` is gone right after them (headless
       * `visible()/addSheet()/removeSheet()` calls keep the stack, k71: it is the Designer action
       * that resets it). */
      { id: 'insertSheet', label: cm('insert'), menuName: 'gc.spread.contextMenu.insertSheet', disabled: structureLocked, action: () => insertSheetAt(wb, targetIndex()) },
      { id: 'deleteSheet', label: cm('delete'), menuName: 'gc.spread.contextMenu.deleteSheet', disabled: structureLocked, action: () => deleteSheetAt(wb, targetIndex()) },
      { id: 'rename', label: cm('rename'), menuName: 'startEditSheetName', disabled: structureLocked, action: () => { renameInline(); } },
      { id: 'moveCopy', label: cm('moveOrCopy'), menuName: 'sheetTabMoveOrCopy', disabled: structureLocked, action: () => d.showMoveOrCopySheet(target()) },
      { id: 'tabPosition', label: cm('sheetTabPosition'), menuName: 'gc.spread.contextMenu.changeSheetTabPosition', action: () => setTabPositionOpen((open) => !open) },
      { id: 'protect', label: target().options.isProtected ? cm('unprotectSheet') : cm('protectSheet'), menuName: target().options.isProtected ? 'unprotectSheet' : 'protectSheet', action: () => target().options.isProtected ? d.showUnprotectSheet(target()) : d.showProtectSheet(target()) },
      { id: 'tabColor', label: cm('tabColor'), menuName: 'showTabColor', action: () => setTabColorOpen((open) => !open) },
      { id: 'hideSheet', label: cm('hide'), menuName: 'gc.spread.contextMenu.hideSheet', disabled: structureLocked, action: () => { hideSheetOfTab(wb, target()); d.invalidate(); } },
      /* TASK 153 (parity gate icon-menus.spec): the trial disables Unhide when the workbook has no hidden sheet.
       * TASK 157 (`.probe/t157/k2u-tabcolor.mjs`): the trial's item is ENABLED whenever a sheet is hidden and
       * opens its "Unhide one or more sheets" dialog. `visible()` answers 1/0, so the truthiness test (not
       * `=== false`) is what the trial's state maps to. */
      { id: 'unhideSheet', label: cm('unhide'), menuName: 'contextMenuUnhideSheet', disabled: structureLocked || !wb.sheets.some((s) => !s.visible()), action: () => d.showUnhideSheet() },
      { id: 'tagSheet', label: cm('tag'), menuName: 'sheetTag', action: () => { const clicked = target(); d.showDialog('sheetTagDialog', { tag: clicked.tag() ?? '' }, (data) => { clicked.tag(String(data.tag ?? '')); }); } },
    ]);
  } else {
    items = applyMenuData(d, buildContextItems(d, menu));
  }
  const mainNav = items.filter((item) => !item.separator && !item.pasteRow);
  const mainSubItems = subOpen ? mainNav.find((item) => item.id === subOpen)?.submenu ?? null : null;
  installNav(mainNav, (item) => setSubOpen(item.id), () => setSubOpen(null), mainSubItems);
  const mainEnabled = mainNav.filter((item) => !item.disabled);
  const mainSubEnabled = mainSubItems ? mainSubItems.filter((item) => !item.disabled) : null;
  return (
    <div ref={menuRef} className={`gc-designer-context-menu gc-designer-ribbon-dropdown gc-ui-contextmenu-container ui-widget${menu.kind === 'tab' ? ' gc-designer-context-menu-tab' : ''}`} style={{ left: menu.x - host.left, top: menu.y - host.top, width: menu.kind === 'tab' ? 190 : 248, maxHeight: 'none', overflow: 'visible', zIndex: 12000 }} role="menu" onContextMenu={(event) => event.preventDefault()}>
      {items.map((item) => item.separator
        ? <div key={item.id} className="gc-designer-ribbon-separator-horizontal" />
        : item.pasteRow ? (
          <div key={item.id} className="gc-designer-paste-options" data-command={`contextMenu.${item.id}`}>
            <span className="gc-designer-paste-options-label gc-ui-contextmenu-text"><DesignerIcon className="context-paste-options" size={16} />{tr(item.label)}</span>
            <div className="gc-designer-paste-options-row">
              {item.pasteRow.map((button) => (
                <div key={button.id} role="menuitem" title={tr(button.title)} aria-label={tr(button.title)} data-paste={button.id} className="gc-designer-paste-option" onClick={() => run(button.action)}>
                  <DesignerIcon className={button.icon} size={24} />
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* TASK 156 item 5 (`.probe/t156/dbg-ctx3.mjs`, official DOM): a context row is
           * `div.gc-ui-contextmenu-menuitem` > `div.gc-ui-contextmenu-menuitem-content
           * .gc-ui-contextmenu-executable[role=menuitem]` > icon + `span.gc-ui-contextmenu-text`.
           * Our `gc-designer-context-*` classes stay (apps CSS + tests key on them); the content
           * wrapper is `display: contents` in styles.css so the measured look is untouched. */
          <div key={item.id} className={`gc-ui-contextmenu-menuitem gc-designer-context-item${item.disabled ? ' gc-designer-ribbon-list-item-disabled' : ''}${!item.disabled && hl >= 0 && mainEnabled[hl] === item ? ' gc-designer-context-item-active' : ''}`} data-command={`contextMenu.${item.id}`} onMouseEnter={() => { if (item.id === 'tabPosition') setTabPositionOpen(true); if (item.id === 'tabColor') setTabColorOpen(true); if (item.submenu) setSubOpen(item.id); setHl(mainEnabled.indexOf(item)); setSubHl(-1); }} onMouseLeave={() => { if (item.id === 'tabPosition') setTabPositionOpen(false); if (item.id === 'tabColor') setTabColorOpen(false); if (item.submenu) setSubOpen((current) => current === item.id ? null : current); }} onClick={() => { if (!item.disabled) { if (item.id === 'tabPosition') item.action!(); else if (item.id === 'tabColor') { /* TASK 157 item 2 (k65): the trial's click on the Tab Color row keeps the submenu open */ } else if (item.submenu) setSubOpen(item.id); else run(item.action!); } }}>
            <div className="gc-ui-contextmenu-menuitem-content gc-ui-contextmenu-executable" role="menuitem" aria-disabled={item.disabled}>
              {menu.kind === 'tab' && ['deleteSheet', 'rename', 'protect'].includes(item.id) && <svg className="gc-tab-menu-icon" viewBox="0 0 16 16" aria-hidden="true"><path d={`M0.5 1.5h15M0.5 4.5h15M0.5 8.5h${item.id === 'protect' ? 9.5 : item.id === 'deleteSheet' ? 8 : 7.5}M0.5 11.5h${item.id === 'protect' ? 7.5 : 8.5}M0.5 13.5h4.5M0.5 1.5v12M5.5 1.5v10.5M10.5 1.5v7M15.5 1.5v7`} />{item.id === 'deleteSheet' ? <path stroke="#d35c36" strokeWidth="1.5" d="M7.8 8.8l7 7m0-7l-7 7" /> : item.id === 'rename' ? <path stroke="#1684cc" strokeWidth="2.6" d="M6.5 15.5L15.5 7" /> : <><path stroke="#d66a30" d="M8.5 10.5v-1.5a2 2 0 0 1 4 0v1.5" /><path fill="#e78440" stroke="#d66a30" d="M8 11h5.5v4.5h-5.5z" /></>}</svg>}
              {item.icon ? <span className="gc-ui-contextmenu-icon"><DesignerIcon className={item.icon} size={16} /></span> : menu.kind === 'tab' ? null : <span className="gc-designer-context-icon-blank gc-ui-contextmenu-icon" aria-hidden="true" />}
              <span data-label={tr(item.label)} className="gc-ui-contextmenu-text">{tr(item.label)}</span>{item.shortcut && <span className="gc-designer-context-shortcut">{item.shortcut}</span>}
              {(item.submenu || item.id === 'tabPosition' || item.id === 'tabColor') && <span className="gc-designer-context-arrow" aria-hidden="true" />}
            </div>
            {item.id === 'tabColor' && tabColorOpen && <div ref={tabColorRef} className={`gc-designer-ribbon-dropdown gc-designer-context-submenu gc-tab-color-menu${menu.x + 418 > window.innerWidth ? ' gc-designer-context-submenu-left' : ''}`} onClick={(event) => event.stopPropagation()}>
              <div className="gc-tab-color-inner">
                <div className="gc-tab-color-list">
                  <div className="gc-designer-color-menu-title">{tr(cm('themeColors'), 'Theme Colors')}</div>
                  <div className="gc-tab-theme-row"><div className="gc-tab-color-grid">{tabThemeTints[0].map((tint, index) => { const name = tabThemeNames[index]; return <div key={name} className="gc-designer-color-cell" role="radio" aria-label={name} style={{ background: tabSwatchColor(tabBases, index, tint) }} onClick={() => setTabColor(name)} />; })}</div></div>
                  <div className="gc-tab-tint-rows"><div className="gc-tab-color-grid">{tabThemeTints.slice(1).flatMap((row) => row.map((tint, index) => { const name = `${tabThemeNames[index]} ${tint}`; return <div key={name} className="gc-designer-color-cell" role="radio" aria-label={name} style={{ background: tabSwatchColor(tabBases, index, tint) }} onClick={() => setTabColor(name)} />; }))}</div></div>
                  <div className="gc-designer-color-menu-title">{tr(cm('standardColors'), 'Standard Colors')}</div>
                  <div className="gc-tab-theme-row"><div className="gc-tab-color-grid">{['#C00000', '#FF0000', '#FFC000', '#FFFF00', '#92D050', '#00B050', '#00B0F0', '#0070C0', '#002060', '#7030A0'].map((color) => <div key={color} role="radio" aria-label={color} className="gc-designer-color-cell" style={{ background: color }} onClick={() => setTabColor(color)} />)}</div></div>
                </div>
                <div role="menuitem" className="gc-tab-no-color" onClick={() => setTabColor('')}><span className="gc-tab-no-color-icon" aria-hidden="true" /><span>{tr(cm('noColor'), 'No Color')}</span></div>
                <div role="menuitem" className="gc-tab-more-colors" onClick={() => {
                  d.showDialog('tabColorDialog', { red: '', green: '', blue: '', current: tabTarget.options.sheetTabColor || '#FFFFFF' }, (data) => {
                    const hex = ['red', 'green', 'blue'].map((key) => Math.max(0, Math.min(255, Number(data[key]) || 0)).toString(16).padStart(2, '0')).join('');
                    setTabColor(['red', 'green', 'blue'].every((key) => data[key] === '') ? '' : `#${data.pickerSelected ? hex : hex.toUpperCase()}`);
                    d.invalidate();
                  });
                  close();
                }}><svg className="gc-tab-more-colors-icon" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="7" fill="#ffca00" /><circle cx="2.5" cy="3.2" r="0.8" fill="#b5ba84" /><circle cx="3.3" cy="4.2" r="0.8" fill="#bbbb7d" /><circle cx="5" cy="2.8" r="1.2" fill="#3a81ca" /><circle cx="8.8" cy="2.9" r="1.25" fill="#4abb72" /><circle cx="9.6" cy="4" r="0.9" fill="#c1d05e" /><circle cx="2.9" cy="5.9" r="1.25" fill="#fa7947" /></svg><span>{tr(cm('moreColors'), 'More Colors...')}</span></div>
              </div>
            </div>}
            {item.id === 'tabPosition' && tabPositionOpen && <div className="gc-designer-ribbon-dropdown gc-designer-context-submenu gc-ui-contextmenu-container ui-widget" style={{ maxHeight: 'none', overflow: 'visible' }} role="menu">
              {([['Left', 2], ['Right', 3], ['Bottom', 0], ['Top', 1]] as const).map(([label, value]) => <div key={label} className="gc-ui-contextmenu-menuitem gc-designer-context-item" onClick={(event) => { event.stopPropagation(); d.getWorkbook().options.tabStripPosition = value as GC.Spread.Sheets.TabStripPosition; close(); }}><div className="gc-ui-contextmenu-menuitem-content gc-ui-contextmenu-executable" role="menuitem"><span className="gc-ui-contextmenu-text">{label}</span></div></div>)}
            </div>}
            {item.submenu && subOpen === item.id && <div className="gc-designer-ribbon-dropdown gc-designer-context-submenu gc-ui-contextmenu-container ui-widget" style={{ maxHeight: 'none', overflow: 'visible' }} role="menu" onClick={(event) => event.stopPropagation()}>
              {item.submenu.map((sub) => (
                <div key={sub.id ?? sub.label} className={`gc-ui-contextmenu-menuitem gc-designer-context-item${sub.disabled ? ' gc-designer-ribbon-list-item-disabled' : ''}${mainSubEnabled && !sub.disabled && mainSubEnabled[subHl] === sub ? ' gc-designer-context-item-active' : ''}`} data-command={`contextMenu.${item.id}.${sub.id ?? sub.label}`} onMouseEnter={() => setSubHl(mainSubEnabled ? mainSubEnabled.indexOf(sub) : -1)} onClick={() => { if (!sub.disabled) { close(); sub.action(); } }}><div className="gc-ui-contextmenu-menuitem-content gc-ui-contextmenu-executable" role="menuitem" aria-disabled={sub.disabled || undefined}>{sub.icon ? <span className="gc-designer-context-sub-icon gc-ui-contextmenu-icon"><DesignerIcon className={sub.icon} size={16} /></span> : <span className="gc-designer-context-sub-icon gc-ui-contextmenu-icon" />}<span data-label={tr(sub.label)} className="gc-ui-contextmenu-text">{tr(sub.label)}</span></div></div>
              ))}
            </div>}
          </div>
        ))}
    </div>
  );
}
