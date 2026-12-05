/** Install extracted prototype methods in their original order, with class descriptors. */
export function installThemeMethods(prototype: object, methods: object): void {
  const descriptors = Object.getOwnPropertyDescriptors(methods);
  for (const descriptor of Object.values(descriptors))
    descriptor.enumerable = false;
  Object.defineProperties(prototype, descriptors);
}
