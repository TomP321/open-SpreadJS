import { type JsonRecord } from '../serialization.ts';

export const shapeDefaults: JsonRecord = {
  shapeType: 1,
  rotation: 0,
  txBox: false,
  lockText: false,
  presetName: null,
  // Trial values (probe f40sh6-style, read through `shape.style()`): accent fill and hairline.
  fill: { visible: true, color: '#5b9bd5', transparency: 0 },
  line: { visible: true, color: '#41719c', width: 1, dash: 0 },
  text: '',
  textColor: '#000000',
  fontSize: 12,
  fontFamily: 'Calibri',
  textAlignment: 'center',
  control: null,
  cellRange: null,
  src: null,
  groupId: null,
};

/** Public FormControlType values -> paint object names. */
export const FormControlShapeNames: Record<string, string> = {
  button: 'Button',
  spinButton: 'SpinButton',
  scrollBar: 'ScrollBar',
  listBox: 'ListBox',
  checkBox: 'CheckBox',
  optionButton: 'OptionButton',
  label: 'Label',
  groupBox: 'GroupBox',
  comboBox: 'ComboBox',
};
