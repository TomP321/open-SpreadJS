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
      switch (typeof v) {
        case 'string':
          for (let j = 0; j < v.length; j++)
            h = Math.imul(h ^ v.charCodeAt(j), 16777619) >>> 0;
          break;
        case 'number':
          h = Math.imul(h ^ (v | 0), 16777619) >>> 0;
          break;
        case 'boolean':
          h = Math.imul(h ^ (v ? 1 : 2), 16777619) >>> 0;
          break;
        default: {
          let slotTag = 4;
          if (v === NULL_SLOT) slotTag = 3;
          else if (v === NAN_SLOT) slotTag = 5;
          h = Math.imul(h ^ slotTag, 16777619) >>> 0;
        }
      }
    } else {
      h = Math.imul(h ^ slotCode(String(v)), 16777619) >>> 0;
    }
  }
  return h;
}
export function sameSlots(a: unknown[], b: unknown[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
