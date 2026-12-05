import type { CultureInfo } from './culture.ts';
import { splitSections } from './formatter-sections.ts';

/**
 * TASK 116 (Italian user): a culture whose number separators are swapped ("." groups,
 * "," is the decimal point — it-IT) also *writes* its format codes that way
 * ("#.##0,00", "0,00%", "#.###0,00"). Read the core of every numeric section with the
 * culture's own punctuation: the last separator is the decimal point, the ones before it
 * group the integer part, and the section is re-emitted in the canonical punctuation the
 * SSF engine expects. A pattern already in canonical shape ("#,##0.00") is unchanged, so
 * formats stored by the dialog never ping-pong.
 */
export function cultureLocalFormat(
  format: string,
  culture: CultureInfo,
): string {
  const nf = culture.NumberFormat;
  const group = nf?.numberGroupSeparator ?? ',';
  const decimal = nf?.numberDecimalSeparator ?? '.';
  if (group === ',' && decimal === '.') return format;
  return splitSections(format)
    .map((section) => {
      const core = digitCore(section);
      if (!core || canonicalCore(core.text)) return section;
      const swapped = swappedCore(core.text);
      if (!swapped) return section;
      const canonical = `${swapped.groups.join(',')}.${swapped.decimals}`;
      return (
        section.slice(0, core.index) +
        canonical +
        section.slice(core.index + core.text.length)
      );
    })
    .join(';');
}

/** Canonical (en-US) punctuation: one decimal point, and a ',' only as a three-placeholder group. */
function canonicalCore(core: string): boolean {
  const point = core.indexOf('.');
  const intPart = point < 0 ? core : core.slice(0, point);
  const decimals = point < 0 ? '' : core.slice(point + 1);
  if (decimals.includes(',') || decimals.includes('.')) return false;
  if (!intPart.includes(',')) return true;
  const groups = intPart.split(',');
  if (!/^[0#?]+$/.test(groups[0] ?? '')) return false;
  return groups.slice(1).every((g) => g.length === 3 && /^[0#?]+$/.test(g));
}

/** The same core read with swapped punctuation: every '.' groups (three placeholders), the
 * last separator is the decimal point. */
function swappedCore(
  core: string,
): { groups: string[]; decimals: string } | null {
  const positions: number[] = [];
  for (let i = 0; i < core.length; i++)
    if (core[i] === '.' || core[i] === ',') positions.push(i);
  if (!positions.length) return null;
  const last = positions[positions.length - 1];
  const head = core.slice(0, last);
  const decimals = core.slice(last + 1);
  if (!decimals || !/^[0#?]+$/.test(decimals)) return null;
  const groups = head.split(/[.,]/);
  if (!groups.length || !/^[0#?]+$/.test(groups[0])) return null;
  if (groups.slice(1).some((g) => !g.length || !/^[0#?]+$/.test(g)))
    return null;
  return { groups, decimals };
}

/** The first run of digit placeholders (and the punctuation between them) in a section. */
export function digitCore(
  section: string,
): { index: number; text: string } | null {
  const start = section.search(/[0#?]/);
  if (start < 0) return null;
  let end = start;
  while (end < section.length && /[0#?.,]/.test(section[end])) end++;
  return { index: start, text: section.slice(start, end) };
}
