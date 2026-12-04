import { NULL_SLOT, NAN_SLOT } from './style-slots.ts';

const slotCodes = new Map<string, number>();
let slotCodeNext = 1;
function slotCode(s: string): number {
  let c = slotCodes.get(s);
  if (c === undefined) slotCodes.set(s, (c = slotCodeNext++));
  return c;
}
export function hashSlots(slots: unknown[]): number {
  let h = 2166136261;
  for (let i = 0; i < slots.length; i++) {
    const v = slots[i];
    if (i % 3 === 2) {
      if (typeof v === 'string') for (let j = 0; j < v.length; j++) h = (Math.imul(h ^ v.charCodeAt(j), 16777619)) >>> 0;
      else if (typeof v === 'number') h = (Math.imul(h ^ (v | 0), 16777619)) >>> 0;
      else if (typeof v === 'boolean') h = (Math.imul(h ^ (v ? 1 : 2), 16777619)) >>> 0;
      else h = (Math.imul(h ^ (v === NULL_SLOT ? 3 : v === NAN_SLOT ? 5 : 4), 16777619)) >>> 0;
    } else {
      h = (Math.imul(h ^ slotCode(String(v)), 16777619)) >>> 0;
    }
  }
  return h;
}
export function sameSlots(a: unknown[], b: unknown[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
