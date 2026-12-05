import type { DesignerApi as Designer } from '../designer-api.ts';

export function executeNameAndCellState(d: Designer, name: string): boolean {
  switch (name) {
    case 'defineName':
      d.showNewName();
      return true;
    case 'cellStates':
      d.showManageCellStatesDialog();
      return true;
    case 'addCellState':
      d.addCellState();
      return true;
    default:
      return false;
  }
}
