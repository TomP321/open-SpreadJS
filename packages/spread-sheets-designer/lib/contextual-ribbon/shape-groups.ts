import type { IButtonGroup } from '../types.ts';
import { c, dir, dropdown, g, sep } from './builders.ts';

/** Shape Format (trial id `shapeDesign`): the trial's ten groups and their order.
 *  Two groups keep our rendering of the trial's inline galleries (TASK 55 measured
 *  the seven quick-style tiles and the shapes gallery), so the trial's
 *  `insertShapeList`/`changeShapeStyle` ids stay registered as commands
 *  (see `shapeDesignCommandSpecs`) while the config keeps our tile commands. */
export const shapeDesignGroups: IButtonGroup[] = [
  g(
    'Insert Shapes',
    'ribbon-thumbnail-shapeinsertshape',
    {
      children: [
        dir('horizontal', [c('shapeFormatInsertShapes'), c('changeShape')]),
      ],
    },
    { class: 'rb-shape-insert' },
  ),
  g(
    'Shape Styles',
    'ribbon-thumbnail-shapeStyles',
    {
      children: [
        dir('horizontal', [
          c('shapeStyle1'),
          c('shapeStyle2'),
          c('shapeStyle3'),
          c('shapeStyle4'),
          c('shapeStyle5'),
          c('shapeStyle6'),
          c('shapeStyle7'),
          dropdown('shapeStylesMore', []),
        ]),
      ],
    },
    { class: 'rb-shape-styles' },
  ),
  g(
    'Accessibility',
    'ribbon-thumbnail-chart-alt-text',
    { commands: ['shapeAltText'] },
    { class: 'rb-shape-accessibility' },
  ),
  g(
    'Rotate',
    'ribbon-thumbnail-shaperotate',
    {
      children: [
        dropdown('shapeRotate', ['shapeRightRotate90', 'shapeLeftRotate']),
      ],
    },
    { class: 'rb-shape-rotate' },
  ),
  g(
    'Group',
    'ribbon-thumbnail-shapegroup',
    {
      children: [dropdown('shapeCommandGroup', ['shapeGroup', 'shapeUnGroup'])],
    },
    { class: 'rb-shape-group' },
  ),
  g(
    'Align',
    'ribbon-thumbnail-shapealign',
    {
      children: [
        dropdown('shapeCommandAlign', [
          'shapeAlignLeft',
          'shapeAlignCenter',
          'shapeAlignRight',
          sep(),
          'shapeAlignTop',
          'shapeAlignMiddle',
          'shapeAlignBottom',
          sep(),
          'shapeHorizontalDistribute',
          'shapeShapeVerticalDistribute',
          sep(),
          'shapeSnapToGrid',
          'shapeSnapToShape',
        ]),
      ],
    },
    { class: 'rb-shape-align' },
  ),
  g(
    'Arrange',
    'ribbon-thumbnail-shape-arrange',
    {
      children: [
        dir('horizontal', [
          dropdown('bringShapeForwardGroup', [
            'bringShapeForward',
            'bringShapeToFront',
          ]),
          dropdown('sendShapeBackwardGroup', [
            'sendShapeBackward',
            'sendShapeToBack',
          ]),
        ]),
      ],
    },
    { class: 'rb-shape-arrange' },
  ),
  /* The trial shows this group as a "Size" launcher with Height/Width inputs; at the
   * measured 1280px width it collapses exactly like our `shapeSize` dropdown does. */
  g(
    'Size',
    'ribbon-thumbnail-shapesize',
    { children: [dir('vertical', [dropdown('shapeSize', [])])] },
    { class: 'rb-shape-size' },
  ),
  g(
    'Selection Pane',
    'ribbon-thumbnail-selection-panel',
    { commands: ['selectionPaneButton'] },
    { class: 'rb-shape-selection-pane' },
  ),
  g(
    'Format Pane',
    'ribbon-thumbnail-formatPane',
    { commands: ['FormatPane'] },
    { class: 'rb-shape-format-pane' },
  ),
];
