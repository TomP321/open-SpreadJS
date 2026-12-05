import type { DesignerApi, ContextMenuState } from './designer-api.ts';
import { shapesOf } from './core-internals.ts';
import { type HostableObject } from './app-helpers.ts';
import {
  buildContextItems,
  applyMenuData,
  type ContextItem,
} from './context-menu-items.ts';

const cm = (key: string): string => `\${res.contextMenu.${key}}`;

export function buildObjectMenu(
  d: DesignerApi,
  menu: ContextMenuState,
): ContextItem[] {
  if (menu.kind === 'chart')
    return applyMenuData(d, buildContextItems(d, menu));
  const sheet = d.getWorkbook().getActiveSheet();
  const allObjects: HostableObject[] = [
    ...sheet.floatingObjects.all(),
    ...sheet.pictures.all(),
    ...shapesOf(sheet).all(),
    ...sheet.charts.all(),
  ];
  const shape: HostableObject | undefined =
    shapesOf(sheet)
      .all()
      .find((item) => item.name() === menu.objectName) ??
    [...sheet.floatingObjects.all(), ...sheet.pictures.all()].find(
      (item) => item.name() === menu.objectName,
    );
  const selectedName = menu.objectName ?? '';
  const selectOnly = (): void => {
    for (const item of allObjects)
      item.isSelected(item.name() === selectedName);
  };
  const name = String(shape?.name() ?? '');
  const isPicture =
    shape?.typeName === '1' ||
    (shape &&
      'isPicture' in shape &&
      typeof shape.isPicture === 'function' &&
      shape.isPicture());
  // The trial leaves Bring/Send Backward enabled on object menus.
  const shapeItems: ContextItem[] = [
    {
      id: 'cutShapes',
      label: cm('cut'),
      menuName: 'contextMenuCutShapes',
      icon: 'ribbon-button-cut',
      action: () => {
        selectOnly();
        d.executeShapeCommand('contextMenuCutShapes');
      },
    },
    {
      id: 'copyShapes',
      label: cm('copy'),
      menuName: 'contextMenuCopyShapes',
      icon: 'ribbon-button-copy',
      action: () => {
        selectOnly();
        d.executeShapeCommand('contextMenuCopyShapes');
      },
    },
  ];
  if (isPicture)
    shapeItems.push(
      {
        id: 'picturePlaceInCell',
        label: cm('placeInCell'),
        menuName: 'ctxPicturePlaceInCell',
        icon: 'ribbon-button-picture-in-cell',
        action: () => {
          selectOnly();
          d.executeSpecial('placeInCells', null);
        },
      },
      {
        id: 'resetPicture',
        label: cm('resetPictureSize'),
        menuName: 'ctxResetPicture',
        icon: 'ribbon-button-picture',
        action: () => {
          if (
            shape &&
            'resetSize' in shape &&
            typeof shape.resetSize === 'function'
          )
            shape.resetSize();
          d.invalidate();
        },
      },
      {
        id: 'changePicture',
        label: cm('changePicture'),
        menuName: 'ctxChangePicture',
        icon: 'ribbon-button-picture',
        action: () => {
          void d.placePicture('over');
        },
      },
    );
  shapeItems.push(
    {
      id: 'shapeGroup',
      label: cm('group'),
      menuName: 'groupShape',
      icon: 'ribbon-button-shape-group',
      submenu: [
        {
          label: cm('group'),
          menuName: 'shapeGroup',
          icon: 'ribbon-button-shape-group',
          action: () => {
            selectOnly();
            d.executeShapeCommand('shapeGroup');
          },
          disabled: d.selectedShapeCount() < 2,
        },
        {
          label: cm('ungroup'),
          menuName: 'shapeUnGroup',
          icon: 'ribbon-button-shape-ungroup',
          action: () => {
            selectOnly();
            d.executeShapeCommand('shapeUnGroup');
          },
          disabled: !(
            shape &&
            'groupId' in shape &&
            typeof shape.groupId === 'function' &&
            shape.groupId()
          ),
        },
      ],
      action: () => undefined,
    },
    {
      id: 'bringShapeForward',
      label: cm('bringForward'),
      menuName: 'ctxBringShapeForwardGroup',
      icon: 'ribbon-button-shape-bring-forward',
      submenu: [
        {
          label: cm('bringForward'),
          menuName: 'bringShapeForward',
          icon: 'context-sub-bring-forward',
          action: () => {
            selectOnly();
            d.executeShapeCommand('bringShapeForward');
          },
        },
        {
          label: cm('bringToFront'),
          menuName: 'bringShapeToFront',
          icon: 'context-sub-bring-to-front',
          action: () => {
            selectOnly();
            d.executeShapeCommand('bringShapeToFront');
          },
        },
      ],
      action: () => undefined,
    },
    {
      id: 'sendShapeBackward',
      label: cm('sendBackward'),
      menuName: 'ctxSendShapeBackwardGroup',
      icon: 'ribbon-button-shape-send-backward',
      submenu: [
        {
          label: cm('sendBackward'),
          menuName: 'sendShapeBackward',
          icon: 'context-sub-send-backward',
          action: () => {
            selectOnly();
            d.executeShapeCommand('sendShapeBackward');
          },
        },
        {
          label: cm('sendToBack'),
          menuName: 'sendShapeToBack',
          icon: 'context-sub-send-to-back',
          action: () => {
            selectOnly();
            d.executeShapeCommand('sendShapeToBack');
          },
        },
      ],
      action: () => undefined,
    },
    {
      id: 'formatShapes',
      label: cm('formatShape'),
      menuName: 'formatShapes',
      icon: 'ribbon-button-format-pane',
      action: () => {
        selectOnly();
        d._formatShapePanel = name;
        d.invalidate();
      },
    },
    {
      id: 'editShapeHyperlink',
      label: cm('link'),
      menuName: 'shapeLink',
      icon: 'ribbon-button-hyperlink',
      action: () => {
        selectOnly();
        d.showShapeLinkDialog();
      },
    },
    {
      id: 'saveAsPicture',
      label: cm('saveAsPicture'),
      menuName: 'saveAsPicture',
      icon: 'ribbon-button-save-as-picture',
      action: () => {
        selectOnly();
        d.saveShapeAsPicture();
      },
    },
    {
      id: 'editShapeText',
      label: cm('editText'),
      menuName: 'editShapeText',
      action: () => {
        selectOnly();
        d.executeShapeCommand('editShapeText');
      },
    },
  );
  return applyMenuData(d, shapeItems);
}
