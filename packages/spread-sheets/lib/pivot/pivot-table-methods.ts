import { pivotMethodGroups1 } from './pivot-table-method-groups-1.ts';
import { pivotMethodGroups2 } from './pivot-table-method-groups-2.ts';

/** Install the original methods in declaration order with class descriptors. */
export function installPivotTableMethods(prototype: object): void {
  for (const methods of [...pivotMethodGroups1, ...pivotMethodGroups2]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors))
      descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
