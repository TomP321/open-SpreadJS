/* Cell Button tab — mirrors the official tab: toolbar (Add/Delete/Move Up/Move Down), the
 * button list, and every field of fc-ButtonAdded.png (enable, useButtonStyle, position, width,
 * caption, back/hover colors, image type, visibility, command, image src + select, caption
 * align, image width/height) plus a live preview. Values use the official numeric enums. */
/* TASK 149 (enum/format-cells Cell Button combo probes on the trial): the combo shows 16 entries —
 * `Custom..SpinRight` (no None/Collapse/Expand), trial spellings "Ok"/"SpinLeft"/"SpinRight". */
export const IMAGE_TYPES: { text: string; value: number }[] = [
  { text: 'Custom', value: 1 },
  { text: 'Clear', value: 2 },
  { text: 'Cancel', value: 3 },
  { text: 'Ok', value: 4 },
  { text: 'Dropdown', value: 5 },
  { text: 'Ellipsis', value: 6 },
  { text: 'Left', value: 7 },
  { text: 'Right', value: 8 },
  { text: 'Plus', value: 9 },
  { text: 'Minus', value: 10 },
  { text: 'Undo', value: 11 },
  { text: 'Redo', value: 12 },
  { text: 'Search', value: 13 },
  { text: 'Separator', value: 14 },
  { text: 'SpinLeft', value: 15 },
  { text: 'SpinRight', value: 16 },
];

/** TASK 149 (enum/format-cells Cell Button combo "Command"): the trial's cell-button command list. */
export const BUTTON_COMMANDS = [
  'Color Picker',
  'DateTime Picker',
  'Time  Picker',
  'Calculator',
  'Month  Picker',
  'List',
  'Slider',
  'WorkflowList',
  'MultiColumn List',
  'Ok',
  'Cancel',
  'Clear',
  'Undo',
  'Redo',
];

export const BUTTON_DEFAULTS: Record<string, unknown> = {
  enabled: true,
  useButtonStyle: false,
  position: 1,
  width: 20,
  caption: '',
  buttonBackColor: '',
  hoverBackColor: '',
  imageType: 5,
  visibility: 0,
  command: 'none',
  imageSrc: '',
  captionAlign: 1,
  imageWidth: 16,
  imageHeight: 16,
};
