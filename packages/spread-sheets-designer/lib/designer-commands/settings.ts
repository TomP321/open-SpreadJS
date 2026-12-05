import type { DesignerApi as Designer } from '../designer-api.ts';

export function executeSettings(d: Designer, name: string): boolean {
  switch (name) {
    case 'spreadSettingGeneral':
    case 'spreadSettingScrollBar':
    case 'spreadSettingCalculation':
    case 'spreadSettingTabStrip':
      d.showSettings(name);
      return true;
    case 'sheetSettingGeneral':
    case 'sheetSettingGridLine':
    case 'sheetSettingHeaders':
      d.showSheetSettings(name);
      return true;
    default:
      return false;
  }
}
