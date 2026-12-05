export function fieldParts(path: string): string[] {
  return (
    path
      .match(/\[[^\]]*\]|[^.]+/g)
      ?.map((part) =>
        part.startsWith('[') && part.endsWith(']') ? part.slice(1, -1) : part,
      ) ?? []
  );
}
