import type { DesignerApi } from './designer-api.ts';
import { useDesigner } from './store.ts';

/**
 * Controlli programmatici restituiti dall'hook useDesignerControls.
 * Il tipo non espone lo stato interno di ribbon, dialoghi e ciclo di vita.
 * @example
 * const controls: DesignerControls = useDesignerControls();
 */
export type DesignerControls = Pick<
  DesignerApi,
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
 * Accede ai controlli programmatici del DesignerProvider più vicino.
 * Il riferimento rimane stabile per tutta la vita dell'istanza e non sottoscrive
 * gli aggiornamenti. Usa useDesignerVersion per renderizzare informazioni
 * che devono aggiornarsi insieme alla UI del Designer.
 * @returns {DesignerControls} - Controlli dell'istanza nel contesto.
 * @throws se chiamato fuori da DesignerProvider o DesignerContext valorizzato.
 * @example
 * const controls = useDesignerControls();
 * controls.getWorkbook().getActiveSheet().setValue(0, 0, 'Hello');
 */
export function useDesignerControls(): DesignerControls {
  return useDesigner();
}
