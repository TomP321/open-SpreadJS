import * as React from 'react';
import { unsupported } from './runtime.ts';

export function markerChildren<P>(
  children: React.ReactNode,
  marker: unknown,
  path: string,
): React.ReactElement<P>[] {
  const result: React.ReactElement<P>[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === React.Fragment) {
      // React.isValidElement lascia le prop unknown; un Fragment contiene children.
      result.push(
        ...markerChildren<P>(
          (child.props as { children?: React.ReactNode }).children,
          marker,
          path,
        ),
      );
    } else if (child.type === marker) {
      // Verificare l’identità del marker determina P a runtime, ma ReactElement
      // non restringe il tipo delle prop quando si confronta il campo type.
      result.push(child as React.ReactElement<P>);
    } else unsupported(path);
  });
  return result;
}
