/** Compress with zlib when the host has `CompressionStream`; otherwise identity. */
export async function deflate(bytes: Uint8Array): Promise<{ data: Uint8Array; compressed: boolean }> {
  const Ctor = (globalThis as { CompressionStream?: new (format: string) => TransformStream }).CompressionStream;
  if (typeof Ctor !== 'function') return { data: bytes, compressed: false };
  try {
    const transformer = new Ctor('deflate');
    const writable = transformer.writable.getWriter();
    const read = transformer.readable.getReader();
    const write = writable.write(bytes).then(() => writable.close());
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await read.read();
      if (done) break;
      chunks.push(value as Uint8Array);
      size += (value as Uint8Array).length;
    }
    await write;
    const chunk = new Uint8Array(size);
    let at = 0;
    for (const part of chunks) { chunk.set(part, at); at += part.length; }
    // Only worth it when it actually saves bytes and the host produced data.
    if (chunk.length >= bytes.length || chunk.length === 0) return { data: bytes, compressed: false };
    return { data: chunk, compressed: true };
  } catch {
    return { data: bytes, compressed: false };
  }
}
