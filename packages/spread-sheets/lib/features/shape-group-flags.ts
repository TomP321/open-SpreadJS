export const GroupFlagKeys = [
  'alt',
  'canPrint',
  'allowRotate',
  'showHandle',
  'hyperlink',
];

export const GroupPropKeys = [
  'isLocked',
  'isSelected',
  'isVisible',
  'dynamicMove',
  'dynamicSize',
  'allowMove',
  'allowResize',
];

export const groupPropDefaults: Record<string, unknown> = {
  isLocked: true,
  isSelected: false,
  isVisible: true,
  dynamicMove: true,
  dynamicSize: true,
  allowMove: true,
  allowResize: true,
};
