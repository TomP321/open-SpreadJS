import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import type { SpreadSheetsProp } from '../props.ts';
import { WorkbookController } from '../WorkbookController.tsx';
import { useSpreadSheets_private } from '../hooks/useSpreadSheets_private.ts';

/**
 * Hosts a workbook and applies declarative Worksheet and Column children.
 * Access the initialized workbook through workbookInitialized or useSpreadSheets
 * within a SpreadSheetsProvider. The component itself no longer has a class instance.
 * One default sheet is created when no Worksheet markers are supplied. The workbook
 * is destroyed when the host unmounts; its dimensions follow the hostStyle prop
 * (100% width and height by default).
 * @example
 * <SpreadSheets hostStyle={{ height: 300 }}>
 *   <Worksheet name="Data"><Column width={120} /></Worksheet>
 * </SpreadSheets>
 */
export const SpreadSheets: FC<SpreadSheetsProp> = (props) => {
  const [controller] = useState(() => new WorkbookController());
  const publishWorkbook = useSpreadSheets_private();
  const committedProps = useRef(props);

  // Use the null callback for cleanup on both React 18 and React 19.
  const handleHost = useCallback((host: HTMLDivElement | null) => {
    if (host === null) {
      controller.destroy();
      publishWorkbook?.(null);
      return;
    }
    const workbook = controller.mount(host, committedProps.current);
    publishWorkbook?.(workbook);
  }, [controller, publishWorkbook]);

  // STD-06 / B6 exception: sync changed props before paint, only after React commits.
  // Changing the host ref on each render would destroy the workbook; mutating it
  // during render would leak props from interrupted or discarded React renders.
  useLayoutEffect(() => {
    if (committedProps.current === props) return;
    committedProps.current = props;
    if (controller.mounted) controller.update(props);
  });

  // The host classes and sizing preserve the wrapper's existing DOM contract.
  const className = ['container', 'opensheets-host', props.hostClass, props.className].filter(Boolean).join(' ') || undefined;
  // hostStyle includes the legacy object type; React consumes its CSS properties.
  const style = { width: '100%', height: '100%', overflow: 'visible', ...(props.hostStyle as CSSProperties | undefined) };
  return <div ref={handleHost} className={className} style={style} />;
};
