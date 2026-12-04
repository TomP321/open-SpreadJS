/** Split a CSS `padding` shorthand into the four dialog fields. */
export function paddingFields(value: string): Record<string, number> {
  const [top = 0, right = top, bottom = top, left = right] = value
    .split(/\s+/)
    .map(Number);
  return {
    paddingTop: top,
    paddingRight: right,
    paddingBottom: bottom,
    paddingLeft: left,
  };
}
