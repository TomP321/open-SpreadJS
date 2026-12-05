import type { DesignerApi as Designer } from '../designer-api.ts';

export function executePanelAndName(d: Designer, name: string): boolean {
  switch (name) {
    case 'fileMenuPanel':
      d.fileMenuOpen = !d.fileMenuOpen;
      d.invalidate();
      return true;
    case 'formulaBarPanel':
    case 'statusBarPanel':
      d.invalidate();
      return true;
    case 'insertFunction':
      d.showInsertFunction();
      return true;
    case 'nameManager':
      d.showNameManager();
      return true;
    case 'newName':
    case 'newNameCommand':
      d.showNewName();
      return true;
    default:
      return false;
  }
}
