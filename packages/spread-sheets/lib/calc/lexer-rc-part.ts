export function parseRcPart(part: string | undefined): number {
  if (!part) return 0;
  if (part.startsWith('[')) return Number(part.slice(1, -1));
  return Number(part) - 1;
}
export function isRelativePart(part: string | undefined): boolean {
  return !part || part.startsWith('[');
}
