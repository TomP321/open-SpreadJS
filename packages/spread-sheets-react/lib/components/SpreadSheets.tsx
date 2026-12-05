import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FC,
} from 'react';
import type { SpreadSheetsProp } from '../props.ts';
import { WorkbookController } from '../WorkbookController.tsx';
import { useSpreadSheets_private } from '../hooks/useSpreadSheets_private.ts';

/**
 * Ospita un workbook e applica la configurazione dichiarativa dei figli Worksheet e Column.
 * Accedi al workbook inizializzato con workbookInitialized o useSpreadSheets
 * dentro uno SpreadSheetsProvider. Il componente non ha più un’istanza di classe.
 * Se non passi marker Worksheet, viene creato un foglio di default. Il workbook
 * viene distrutto allo smontaggio; le dimensioni seguono la prop hostStyle
 * (larghezza e altezza al 100% di default).
 * @example
 * <SpreadSheets hostStyle={{ height: 300 }}>
 *   <Worksheet name="Data"><Column width={120} /></Worksheet>
 * </SpreadSheets>
 */
export const SpreadSheets: FC<SpreadSheetsProp> = (props) => {
  const [controller] = useState(() => new WorkbookController());
  const publishWorkbook = useSpreadSheets_private();
  const committedProps = useRef(props);

  // Usa la callback con null per il cleanup sia in React 18 sia in React 19.
  const handleHost = useCallback(
    (host: HTMLDivElement | null) => {
      if (host === null) {
        controller.destroy();
        publishWorkbook?.(null);
        return;
      }
      const workbook = controller.mount(host, committedProps.current);
      publishWorkbook?.(workbook);
    },
    [controller, publishWorkbook],
  );

  // Eccezione STD-06 / B6: sincronizza le prop prima del paint, solo dopo il commit React.
  // Cambiare la ref dell’host a ogni render distruggerebbe il workbook; mutarlo
  // durante il render propagherebbe prop da render React interrotti o scartati.
  useLayoutEffect(() => {
    if (committedProps.current === props) return;
    committedProps.current = props;
    if (controller.mounted) controller.update(props);
  });

  // Classi e dimensioni dell’host conservano il contratto DOM del wrapper.
  const className =
    ['container', 'sheetsmith-host', props.hostClass, props.className]
      .filter(Boolean)
      .join(' ') || undefined;
  // hostStyle include il tipo object storico; React ne usa le proprietà CSS.
  const style = {
    width: '100%',
    height: '100%',
    overflow: 'visible',
    ...(props.hostStyle as CSSProperties | undefined),
  };
  return <div ref={handleHost} className={className} style={style} />;
};
