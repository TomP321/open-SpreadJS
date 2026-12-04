import { GC } from './main.ts';
// Script-tag builds install GC on hosts whose global type has no GC declaration.
(globalThis as typeof globalThis & { GC: typeof GC }).GC = GC;
