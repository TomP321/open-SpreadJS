import { originalDeclarationDoc } from './contract-docs.ts';

const shapeEnums = [
  'ArrowheadLength',
  'ArrowheadStyle',
  'ArrowheadWidth',
  'AutoShapeType',
  'CompoundType',
  'ConnectorType',
  'FormControlType',
  'GradientFillType',
  'HitTestLineEnd',
  'HitTestType',
  'HorizontalAlign',
  'LinearGradientFillDirection',
  'LineCapStyle',
  'LineJoinStyle',
  'ListBoxSelectionType',
  'PresetLineDashStyle',
  'RadialGradientFillDirection',
  'ResizeHandleType',
  'ResizeMode',
  'ShapeFillType',
  'SnapMode',
  'TextDirection',
  'TextureFillAlignment',
  'TextureFillMirrorType',
  'VerticalAlign',
];

/** Raccoglie la documentazione originale del layout delle immagini e degli enum delle forme, comprese le opzioni non supportate. */
export function shapeEnumContractDocs(): Map<string, string> {
  const paths = [
    'GC.Spread.Sheets.ImageLayout',
    ...shapeEnums.map((name) => `GC.Spread.Sheets.Shapes.${name}`),
  ];
  return new Map(
    paths.map((path) => [
      path,
      originalDeclarationDoc(path, 'generated/enums.ts'),
    ]),
  );
}
