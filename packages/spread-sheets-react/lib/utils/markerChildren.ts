import * as React from 'react';
import { unsupported } from './runtime.ts';

export function markerChildren<P>(children: React.ReactNode, marker: unknown, path: string): React.ReactElement<P>[] {
  const result: React.ReactElement<P>[] = [];
  React.Children.forEach(children, child => {
    if (!React.isValidElement(child)) return;
    if (child.type === React.Fragment) {
      // React.isValidElement leaves props unknown; a Fragment carries children.
      result.push(...markerChildren<P>((child.props as { children?: React.ReactNode }).children, marker, path));
    } else if (child.type === marker) {
      // Checking the marker identity establishes P at runtime, but ReactElement
      // does not narrow its props type when its type field is compared.
      result.push(child as React.ReactElement<P>);
    } else unsupported(path);
  });
  return result;
}
