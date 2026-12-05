export function matchAt(
  re: RegExp,
  text: string,
  pos: number,
): RegExpExecArray | null {
  re.lastIndex = pos;
  return re.exec(text);
}
