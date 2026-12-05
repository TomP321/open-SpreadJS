/** Compress with zlib when the host has `CompressionStream`; otherwise identity. */
export async function deflate(
  bytes: Uint8Array,
): Promise<{ data: Uint8Array; compressed: boolean }> {
  // Hosts may omit CompressionStream even though the DOM types declare it.
  const compressionStream = globalThis.CompressionStream;
  if (typeof compressionStream !== 'function')
    return { data: bytes, compressed: false };
  try {
    const transformer = new compressionStream('deflate');
    const writable = transformer.writable.getWriter();
    const read = transformer.readable.getReader();
    // DOM BufferSource excludes shared buffers; preserve the host write attempt and catch/fallback without copying.
    const write = writable
      .write(bytes as Uint8Array<ArrayBuffer>)
      .then(() => writable.close());
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await read.read();
      if (done) break;
      chunks.push(value);
      size += value.length;
    }
    await write;
    const chunk = new Uint8Array(size);
    let at = 0;
    for (const part of chunks) {
      chunk.set(part, at);
      at += part.length;
    }
    // Only worth it when it actually saves bytes and the host produced data.
    if (chunk.length >= bytes.length || chunk.length === 0)
      return { data: bytes, compressed: false };
    return { data: chunk, compressed: true };
  } catch {
    return { data: bytes, compressed: false };
  }
}
