import type { CalcContext, CalcValue } from './calc-model.ts';
import { toNumber } from './calc-coercion.ts';
export function callFunction(
  name: string,
  args: CalcValue[],
  ctx: CalcContext,
): CalcValue {
  const nums = args.map(toNumber);
  const flat = args.filter(
    (a): a is number => typeof a === 'number' && Number.isFinite(a),
  );
  switch (name.toUpperCase()) {
    case 'IF':
      return toNumber(args[0]) !== 0 ? (args[1] ?? null) : (args[2] ?? null);
    case 'AND':
      return nums.every((n) => n !== 0);
    case 'OR':
      return nums.some((n) => n !== 0);
    case 'NOT':
      return !(toNumber(args[0]) !== 0);
    case 'SUM':
      return flat.reduce((s, v) => s + v, 0);
    case 'AVERAGE':
    case 'AVERAGEA':
      return flat.length
        ? flat.reduce((s, v) => s + v, 0) / flat.length
        : (ctx.error?.('#DIV/0!') ?? null);
    case 'COUNT':
      return args.filter((a) => typeof a === 'number').length;
    case 'MIN':
      return flat.length ? Math.min(...flat) : 0;
    case 'MAX':
      return flat.length ? Math.max(...flat) : 0;
    case 'ABS':
      return Math.abs(nums[0] ?? 0);
    case 'ROUND': {
      const digits = Math.trunc(nums[1] ?? 0);
      const factor = 10 ** digits;
      return Math.round((nums[0] ?? 0) * factor) / factor;
    }
    case 'INT':
      return Math.floor(nums[0] ?? 0);
    case 'MOD': {
      const [a, b] = nums;
      if (!b) return ctx.error?.('#DIV/0!') ?? null;
      return a! - Math.floor(a! / b!) * b!;
    }
    case 'PI':
      return Math.PI;
    case 'SQRT':
      return Math.sqrt(nums[0] ?? 0);
    case 'ISERROR':
    case 'ISERR': {
      const v = args[0];
      return (
        typeof v === 'string' &&
        /^#(DIV\/0!|REF!|VALUE!|NAME\?|NUM!|\?)/.test(v)
      );
    }
    default:
      return ctx.error?.('#NAME?') ?? null;
  }
}
