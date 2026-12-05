import { Args } from '../evaluate.ts';

export function complexParts(
  text: string,
): { re: number; im: number; suffix: string } | undefined {
  const trimmed = text.trim().replace(/\s+/g, '');
  if (!trimmed) return undefined;
  const suffixMatch = /([ij])$/i.exec(trimmed);
  const suffix = suffixMatch ? suffixMatch[1]!.toLowerCase() : 'i';
  let body = suffixMatch ? trimmed.slice(0, -1) : trimmed;
  if (!body) return { re: 0, im: 1, suffix };
  if (body.endsWith('+') || body.endsWith('-')) body += '1';
  const split = /([+-]?)([^+-]+)([+-])([^+-]+)$/.exec(body);
  if (split) {
    const re = Number(split[2]);
    const im = Number(split[4]);
    if (Number.isNaN(re) || Number.isNaN(im)) return undefined;
    return { re, im: split[3] === '-' ? -im : im, suffix };
  }
  const pure = Number(body);
  if (!Number.isNaN(pure)) {
    // A bare number is the real part unless it ends with the suffix.
    return suffixMatch
      ? { re: 0, im: pure, suffix }
      : { re: pure, im: 0, suffix };
  }
  return undefined;
}

export function formatComplex(re: number, im: number, suffix = 'i'): string {
  const roundedRe = re;
  const roundedIm = im;
  if (roundedIm === 0) return String(roundedRe);
  const imaginary =
    Math.abs(roundedIm) === 1 ? suffix : `${roundedIm}${suffix}`;
  if (roundedRe === 0)
    return roundedIm < 0 ? `-${imaginary.replace('-', '')}` : imaginary;
  const sign = roundedIm >= 0 ? '+' : '-';
  const magnitude = Math.abs(roundedIm);
  const imagText = magnitude === 1 ? suffix : `${magnitude}${suffix}`;
  return `${roundedRe}${sign}${imagText}`;
}

export function complexArg(
  args: Args,
  index: number,
): { re: number; im: number; suffix: string } | undefined {
  const text = args.text(index);
  return complexParts(text);
}
