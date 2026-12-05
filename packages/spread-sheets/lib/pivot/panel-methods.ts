import { panelRender } from './panel-render.ts';
import { panelFieldSection } from './panel-field-section.ts';
import { panelAreaSection } from './panel-area-section.ts';
import { panelFieldChange } from './panel-field-change.ts';
import { panelViewsSection } from './panel-views-section.ts';
import { panelDeferred } from './panel-deferred.ts';

export function installPanelMethods(prototype: object): void {
  for (const methods of [
    panelRender,
    panelFieldSection,
    panelAreaSection,
    panelFieldChange,
    panelViewsSection,
    panelDeferred,
  ]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors))
      descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
