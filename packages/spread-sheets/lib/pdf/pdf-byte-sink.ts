/** Growable byte buffer with an ASCII convenience writer. */
export class ByteSink {
  private buffer = new Uint8Array(1 << 14);
  private used = 0;
  get length(): number {
    return this.used;
  }
  private ensure(extra: number): void {
    if (this.used + extra <= this.buffer.length) return;
    let size = this.buffer.length * 2;
    while (size < this.used + extra) size *= 2;
    const next = new Uint8Array(size);
    next.set(this.buffer.subarray(0, this.used));
    this.buffer = next;
  }
  pushByte(byte: number): void {
    this.ensure(1);
    this.buffer[this.used++] = byte & 0xff;
  }
  pushAscii(text: string): void {
    this.ensure(text.length);
    for (let i = 0; i < text.length; i++)
      this.buffer[this.used++] = text.charCodeAt(i) & 0xff;
  }
  pushBytes(data: Uint8Array): void {
    this.ensure(data.length);
    this.buffer.set(data, this.used);
    this.used += data.length;
  }
  bytes(): Uint8Array {
    return this.buffer.slice(0, this.used);
  }
}
