interface NumberFormatSeparators {
  numberGroupSeparator?: string;
  NumberGroupSeparator?: string;
  numberDecimalSeparator?: string;
  NumberDecimalSeparator?: string;
}
interface FormatCultureRoot {
  Spread?: {
    Common?: {
      CultureManager?: {
        culture?: () => string;
        getCultureInfo?: (name: string) =>
          | {
              numberFormat?: NumberFormatSeparators;
              NumberFormat?: NumberFormatSeparators;
            }
          | undefined;
      };
    };
  };
}

/**
 * TASK 116 (an Italian user types format codes with Italian separators): when the workbook
 * culture writes numbers with swapped separators ("." group / "," decimal — it-IT), a Custom
 * input that is NOT already canonical ("#,##0.00" stays as it is) but reads correctly with the
 * culture's own punctuation ("#.##0,00", "0,00%", "#.###0,00") is rewritten to the canonical
 * code shape ("#,##0.00", "0.00%") before it is stored, so what lands on the sheet/field is the
 * same culture-invariant code the Designer's own generators produce. The core applies the same
 * reading at render time (`cultureLocalFormat` in `@sheetsmith/spread-sheets` formatter.ts), so
 * codes that arrive through the API or a saved file keep working without a rewrite.
 */
export function localizeFormatInput(input: string, gc: unknown): string {
  const code = String(input ?? '');
  if (!code || !/[.,]/.test(code)) return code;
  let group: string = ',';
  let decimal: string = '.';
  try {
    // The injected core namespace can expose either spelling of the culture format record.
    const cm = (gc as FormatCultureRoot | undefined)?.Spread?.Common
      ?.CultureManager;
    const culture = cm?.culture?.();
    const info = culture ? cm?.getCultureInfo?.(culture) : undefined;
    const nf = info?.numberFormat ?? info?.NumberFormat ?? {};
    group = nf.numberGroupSeparator ?? nf.NumberGroupSeparator ?? ',';
    decimal = nf.numberDecimalSeparator ?? nf.NumberDecimalSeparator ?? '.';
  } catch {
    return code;
  }
  if (group === ',' && decimal === '.') return code; // canonical culture — nothing to rewrite
  return replaceDigitCores(code, (core) => {
    if (canonicalCoreShape(core)) return null; // already canonical: leave it alone
    const swapped = swappedCoreShape(core, group, decimal);
    if (!swapped) return null;
    return `${swapped.groups.join(',')}.${swapped.decimals}`;
  });
}

/** Applies `rewrite` to every digit-placeholder core of a format code (the run of digit
 * placeholders and the separators between them), leaving literals, quotes and [...] tags intact. */
function replaceDigitCores(
  code: string,
  rewrite: (core: string) => string | null,
): string {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    if (ch === '"' || ch === '\\') {
      let j = i + 1;
      if (ch === '\\') {
        out += code.slice(i, Math.min(j + 1, code.length));
        i = j + 1;
        continue;
      }
      while (j < code.length && code[j] !== '"') j++;
      out += code.slice(i, Math.min(j + 1, code.length));
      i = j + 1;
      continue;
    }
    if (ch === '[') {
      const end = code.indexOf(']', i);
      const stop = end < 0 ? code.length : end + 1;
      out += code.slice(i, stop);
      i = stop;
      continue;
    }
    if (/[0#?]/.test(ch)) {
      let j = i;
      while (j < code.length && /[0#?.,]/.test(code[j])) j++;
      const core = code.slice(i, j);
      out += rewrite(core) ?? core;
      i = j;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function canonicalCoreShape(core: string): boolean {
  const point = core.indexOf('.');
  const intPart = point < 0 ? core : core.slice(0, point);
  const decimals = point < 0 ? '' : core.slice(point + 1);
  if (decimals.includes(',') || decimals.includes('.')) return false;
  if (!intPart.includes(',')) return true;
  const groups = intPart.split(',');
  if (!/^[0#?]+$/.test(groups[0] ?? '')) return false;
  return groups.slice(1).every((g) => g.length === 3 && /^[0#?]+$/.test(g));
}

function swappedCoreShape(
  core: string,
  group: string,
  decimal: string,
): { groups: string[]; decimals: string } | null {
  const positions: number[] = [];
  for (let i = 0; i < core.length; i++)
    if (core[i] === group || core[i] === decimal) positions.push(i);
  if (!positions.length) return null;
  const last = positions[positions.length - 1];
  const decimals = core.slice(last + 1);
  if (!decimals || !/^[0#?]+$/.test(decimals)) return null;
  const groupPattern = group === '.' || decimal === '.' ? '\\.' : group;
  const groups = core
    .slice(0, last)
    .split(new RegExp(`[${groupPattern}${decimal === '.' ? '\\.' : decimal}]`));
  if (!groups.length || !/^[0#?]+$/.test(groups[0])) return null;
  if (groups.slice(1).some((g) => !g.length || !/^[0#?]+$/.test(g)))
    return null;
  return { groups, decimals };
}
