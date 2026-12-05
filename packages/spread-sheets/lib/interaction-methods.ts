import { interactionMethodGroups1 } from './interaction-method-groups-1.ts';
import { interactionMethodGroups2 } from './interaction-method-groups-2.ts';
import { interactionMethodGroups3 } from './interaction-method-groups-3.ts';
/** Install original methods and accessor in declaration order with class descriptors. */
export function installInteractionMethods(prototype: object): void {
  for (const methods of [
    ...interactionMethodGroups1,
    ...interactionMethodGroups2,
    ...interactionMethodGroups3,
  ]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors))
      descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
