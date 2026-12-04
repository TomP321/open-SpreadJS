import { originalDeclarationDoc } from './contract-docs.ts';

const enumNames = [
  'ButtonImageType',
  'ButtonPosition',
  'ButtonVisibility',
  'CalendarPage',
  'CalendarStartDay',
  'CaptionAlignment',
  'CornerPosition',
  'DropdownListValue',
  'DropDownType',
  'EditorStatus',
  'IconPosition',
  'ImeMode',
  'LabelAlignment',
  'LabelVisibility',
  'LayoutDirection',
  'LayoutDisplayAs',
];
const maskSources = {
  getNamedPatterns: 'features/input-mask-registry.ts',
  namedPattern: 'features/input-mask-registry.ts',
  validatePattern: 'features/input-mask-validation.ts',
};

/** Collect comments for cell adornments, editor options and mask functions. */
export function cellExtrasContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const name of enumNames) {
    const path = `GC.Spread.Sheets.${name}`;
    docs.set(path, originalDeclarationDoc(path, 'generated/enums.ts'));
  }
  for (const [name, file] of Object.entries(maskSources)) {
    docs.set(`GC.Spread.Sheets.InputMask.${name}`, originalDeclarationDoc(name, file));
  }
  return docs;
}
