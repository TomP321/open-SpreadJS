import { UNITS, PREFIXES } from './engineering-unit-data.ts';
import { error, ErrorCode } from '../values.ts';
import { define, type DefinedFunction } from './common.ts';

export function unitFactor(
  unit: string,
): { dimension: string; factor: number } | undefined {
  if (UNITS[unit])
    return { dimension: UNITS[unit]!.dimension, factor: UNITS[unit]!.factor };
  // Try a metric prefix (longest first).
  for (const prefix of [
    'da',
    'Yi',
    'Zi',
    'Ei',
    'Pi',
    'Ti',
    'Gi',
    'Mi',
    'ki',
    'Y',
    'Z',
    'E',
    'P',
    'T',
    'G',
    'M',
    'k',
    'h',
    'd',
    'c',
    'm',
    'u',
    'n',
    'p',
    'f',
    'a',
    'z',
    'y',
  ]) {
    if (unit.startsWith(prefix)) {
      const base = unit.slice(prefix.length);
      const definition = UNITS[base];
      if (definition?.prefixable)
        return {
          dimension: definition.dimension,
          factor: definition.factor * PREFIXES[prefix]!,
        };
    }
  }
  return undefined;
}

export function convertUnits(
  value: number,
  from: string,
  to: string,
): number | ReturnType<typeof error> {
  if (from === to) return value;
  const temperature = (
    input: number,
    source: string,
    target: string,
  ): number | undefined => {
    let celsius: number;
    switch (source) {
      case 'C':
      case 'cel':
        celsius = input;
        break;
      case 'F':
      case 'fah':
        celsius = ((input - 32) * 5) / 9;
        break;
      case 'K':
      case 'kel':
        celsius = input - 273.15;
        break;
      case 'Rank':
        celsius = ((input - 491.67) * 5) / 9;
        break;
      case 'Reau':
        celsius = (input * 5) / 4;
        break;
      default:
        return undefined;
    }
    switch (target) {
      case 'C':
      case 'cel':
        return celsius * 1 + 0;
      case 'F':
      case 'fah':
        return (celsius * 9) / 5 + 32;
      case 'K':
      case 'kel':
        return celsius + 273.15;
      case 'Rank':
        return ((celsius + 273.15) * 9) / 5;
      case 'Reau':
        return (celsius * 4) / 5;
      default:
        return undefined;
    }
  };
  const fromUnit = unitFactor(from);
  const toUnit = unitFactor(to);
  if (!fromUnit || !toUnit) {
    const temperatureResult = temperature(value, from, to);
    if (temperatureResult !== undefined) return temperatureResult;
    return error(ErrorCode.na);
  }
  if (fromUnit.dimension !== toUnit.dimension) return error(ErrorCode.na);
  return (value * fromUnit.factor) / toUnit.factor;
}

export const ENGINEERING_UNIT_FUNCTIONS: DefinedFunction[] = [
  define('CONVERT', 3, 3, (args) => {
    const value = args.number(0);
    const from = args.text(1);
    const to = args.text(2);
    return convertUnits(value, from, to);
  }),
];
