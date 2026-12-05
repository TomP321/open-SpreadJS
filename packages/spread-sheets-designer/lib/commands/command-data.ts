/** Dialog commands supply a data record through the open command argument bag. */
export function commandData(
  args: Record<string, unknown>,
): Record<string, unknown> {
  // The command protocol has no per-command payload type. Preserve non-null payloads verbatim.
  return (args.data ?? {}) as Record<string, unknown>;
}
