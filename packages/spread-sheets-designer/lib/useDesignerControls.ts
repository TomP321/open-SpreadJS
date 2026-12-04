import type { DesignerApi } from './designer-api.ts';
import { useDesigner } from './store.ts';

/**
 * Programmatic controls exposed by the Designer hook.
 * Internal ribbon, dialog and lifecycle state are deliberately not exposed.
 */
export type DesignerControls = Pick<DesignerApi,
  | 'getWorkbook'
  | 'getConfig'
  | 'getData'
  | 'setData'
  | 'getCommand'
  | 'getCommandState'
  | 'executeCommand'
  | 'activeRibbonTab'
  | 'showDialog'
  | 'closeDialog'
  | 'showMessageBox'
  | 'closeMessageBox'
  | 'refresh'
>;

/**
 * Gets the programmatic controls of the nearest DesignerProvider.
 * The reference stays stable for the lifetime of the instance and does not
 * subscribe to Designer updates. Use useDesignerVersion when rendering
 * information that must refresh with the Designer UI.
 * @returns The scoped Designer controls.
 * @throws If called outside a DesignerProvider or DesignerContext.
 * @example
 * const controls = useDesignerControls();
 * controls.getWorkbook().getActiveSheet().setValue(0, 0, 'Hello');
 */
export function useDesignerControls(): DesignerControls {
  return useDesigner();
}
