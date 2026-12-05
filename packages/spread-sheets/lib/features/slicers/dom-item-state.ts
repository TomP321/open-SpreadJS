import type { ItemSlicer } from './dom-item-slicer.ts';

export interface ItemSlicerDomState extends Pick<
  ItemSlicer,
  'slicerData' | 'columnName'
> {
  props: Record<string, unknown>;
  element: HTMLElement | null;
  rendered: boolean;
}
