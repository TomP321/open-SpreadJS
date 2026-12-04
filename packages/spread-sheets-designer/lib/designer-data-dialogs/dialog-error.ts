export function dialogErrorMessage(error: unknown): unknown {
  // Dialog callbacks may receive non-Error throws, including plain objects with a message.
  // Read the original optional slot without filtering or converting the thrown value.
  return (error as { message?: unknown } | null | undefined)?.message;
}
