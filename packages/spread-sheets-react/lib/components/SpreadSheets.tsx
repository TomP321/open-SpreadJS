import { useLayoutEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import type { SpreadSheetsProp } from '../props.ts';
import { WorkbookController } from '../WorkbookController.tsx';
import { useSpreadSheets_private } from '../hooks/useSpreadSheets_private.ts';

/**
 * Hosts a workbook and applies declarative Worksheet and Column children.
 * Access the initialized workbook through workbookInitialized or useSpreadSheets
 * within a SpreadSheetsProvider. The component itself no longer has a class instance.
 */
export const SpreadSheets: FC<SpreadSheetsProp> = (props) => {
  const host = useRef<HTMLDivElement>(null);
  const [controller] = useState(() => new WorkbookController());
  const publishWorkbook = useSpreadSheets_private();

  // STD-06 will replace this commit-phase lifecycle with callback refs.
  useLayoutEffect(() => () => {
    controller.destroy();
    publishWorkbook?.(null);
  }, [controller, publishWorkbook]);
  useLayoutEffect(() => {
    if (!host.current) return;
    if (controller.mounted) controller.update(props);
    else {
      const workbook = controller.mount(host.current, props);
      publishWorkbook?.(workbook);
    }
  });

  // The host classes and sizing preserve the wrapper's existing DOM contract.
  const className = ['container', 'opensheets-host', props.hostClass, props.className].filter(Boolean).join(' ') || undefined;
  // hostStyle includes the legacy object type; React consumes its CSS properties.
  const style = { width: '100%', height: '100%', overflow: 'visible', ...(props.hostStyle as CSSProperties | undefined) };
  return <div ref={host} className={className} style={style} />;
};
