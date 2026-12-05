import { useContext, type CSSProperties, type FC, type ReactNode } from 'react';
import { ConfigProvider } from 'antd';
import type {
  Designer as DesignerComponent,
  IDesignerConfig,
} from '@mescius/spread-sheets-designer';
import { DesignerHost } from './DesignerHost.tsx';

/** Opzioni per montare un Designer e accedere al controllo sottostante. */
export interface DesignerProp {
  /** Configurazione del controllo; un nuovo valore definito aggiorna l’istanza esistente. */
  config?: IDesignerConfig;
  /** Dimensioni e altri stili CSS dell’host, che sovrascrivono larghezza e altezza di default al 100%. */
  styleInfo?: CSSProperties;
  /** Opzioni iniziali del workbook passate alla costruzione del controllo. */
  spreadOptions?: Record<string, unknown>;
  /** Riceve il controllo dopo la costruzione, prima che venga pubblicato nel context. */
  designerInitialized?: (designer: DesignerComponent) => void;
  children?: ReactNode;
  className?: string;
}

/**
 * Ospita un controllo Designer, applicando le modifiche alla configurazione e al tema
 * effettivo del ConfigProvider di Ant Design senza ricrearlo.
 * Accedi al controllo tramite designerInitialized o useDesigner dentro un DesignerProvider.
 * Il controllo viene distrutto allo smontaggio; spreadOptions si applica solo alla costruzione.
 * @example
 * <Designer styleInfo={{ height: 480 }} designerInitialized={designer => {
 *   designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ready');
 * }} />
 */
export const Designer: FC<DesignerProp> = (props) => {
  const { theme: consumerTheme } = useContext(ConfigProvider.ConfigContext);
  return <DesignerHost {...props} consumerTheme={consumerTheme} />;
};
