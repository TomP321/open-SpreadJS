import { GC } from './main.ts';
(globalThis as typeof globalThis & { GC: typeof GC }).GC = GC;
