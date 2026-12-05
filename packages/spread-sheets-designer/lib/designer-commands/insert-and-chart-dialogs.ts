import type { DesignerApi as Designer } from '../designer-api.ts';

export function executeInsertAndChartDialog(
  d: Designer,
  name: string,
): boolean {
  switch (name) {
    case 'insertSlicer':
      d.showInsertSlicerDialog();
      return true;
    case 'barCodeSetting':
      d.showBarcodeDialog();
      return true;
    case 'changeChartTypeDialog':
      d.showChartCommandDialog('changeChartType');
      return true;
    case 'selectData':
      d.showChartCommandDialog('selectData');
      return true;
    case 'moveChartDialog':
      d.showChartCommandDialog('moveChart');
      return true;
    default:
      return false;
  }
}
