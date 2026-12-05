export interface ModelEvent {
  type: string;
  namespace: string;
  target: unknown;
  data?: unknown;
  preventDefault(): void;
  isDefaultPrevented(): boolean;
}
export type EventInfo = Record<string, unknown>;
export type EventHandler = (event: ModelEvent, info: EventInfo) => void;
interface Binding {
  type: string;
  namespaces: string[];
  data: unknown;
  handler: EventHandler;
}
export class EventHub {
  depth = 0;
  private bindings: Binding[] = [];
  constructor(private target: object) {}
  bind(types: string, data?: unknown, fn?: EventHandler): void {
    // The two-argument bind overload takes a handler in the open data slot.
    const handler =
      fn ?? (typeof data === 'function' ? (data as EventHandler) : undefined);
    if (!handler) return;
    for (const token of types.trim().split(/\s+/)) {
      const [type, ...namespaces] = token.split('.');
      if (type)
        this.bindings.push({
          type,
          namespaces: namespaces.sort(),
          data: fn ? data : undefined,
          handler,
        });
    }
  }
  unbind(types: string, handler?: EventHandler): void {
    for (const token of types.trim().split(/\s+/)) {
      const [type, ...namespaces] = token.split('.');
      this.bindings = this.bindings.filter(
        (b) =>
          !(
            (!type || b.type === type) &&
            namespaces.every((n) => b.namespaces.includes(n)) &&
            (!handler || b.handler === handler)
          ),
      );
    }
  }
  unbindAll(): void {
    this.bindings = [];
  }
  has(type: string): boolean {
    return this.bindings.some((binding) => binding.type === type);
  }
  emit(type: string, info: EventInfo): void {
    if (this.depth || !this.bindings.length) return;
    for (const binding of [...this.bindings])
      if (binding.type === type) {
        let prevented = false;
        binding.handler.call(
          this.target,
          {
            type,
            namespace: binding.namespaces.join('.'),
            target: this.target,
            data: binding.data,
            preventDefault() {
              prevented = true;
            },
            isDefaultPrevented() {
              return prevented;
            },
          },
          info,
        );
      }
  }
}
