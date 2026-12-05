/** Outer frame size [width, height] of the New Formatting Rule dialog (reference, DPR 1): it depends on the rule
 * type and, for "Format all cells based on their values", on the chosen format style. */
const VALUE_FORMAT_SIZES: Readonly<Record<string, readonly [number, number]>> =
  {
    '2-Color Scale': [464, 575.66],
    '3-Color Scale': [650, 575.66],
    'Data Bar': [650, 700.66],
    'Icon Sets': [670, 609.66],
    'Icon Set': [670, 609.66],
    Sparkline: [575, 766.72],
  };
const CONTAIN_SIZE: readonly [number, number] = [675, 529.66];
const OTHER_SIZE: readonly [number, number] = [430, 529.66];

/** Key the frame sizing uses: the rule type, plus the format style for type 0. */
export function newRuleFrameKey(data: Record<string, unknown>): string {
  const type = Number(data.type ?? 0);
  return type === 0
    ? `0:${String(data.valueFormat ?? '2-Color Scale')}`
    : String(type);
}

/** Size for a key made by `newRuleFrameKey`. */
export function newRuleFrameSize(
  key: string,
): readonly [number, number] | undefined {
  if (key.startsWith('0:'))
    return (
      VALUE_FORMAT_SIZES[key.slice(2)] ?? VALUE_FORMAT_SIZES['2-Color Scale']
    );
  return key === '1' ? CONTAIN_SIZE : OTHER_SIZE;
}
