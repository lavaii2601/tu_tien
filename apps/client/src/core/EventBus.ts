type Handler<T> = (payload: T) => void;

/** Minimal typed pub/sub. Modules talk through events instead of importing each other. */
export class EventBus<E extends object> {
  private readonly handlers = new Map<keyof E, Set<Handler<never>>>();

  on<K extends keyof E>(key: K, fn: Handler<E[K]>): () => void {
    let set = this.handlers.get(key);
    if (!set) {
      set = new Set();
      this.handlers.set(key, set);
    }
    set.add(fn as Handler<never>);
    return () => this.off(key, fn);
  }

  once<K extends keyof E>(key: K, fn: Handler<E[K]>): () => void {
    const off = this.on(key, (p) => {
      off();
      fn(p);
    });
    return off;
  }

  off<K extends keyof E>(key: K, fn: Handler<E[K]>): void {
    this.handlers.get(key)?.delete(fn as Handler<never>);
  }

  emit<K extends keyof E>(key: K, payload: E[K]): void {
    const set = this.handlers.get(key);
    if (!set) return;
    for (const fn of [...set]) {
      try {
        (fn as Handler<E[K]>)(payload);
      } catch (err) {
        console.error(`[EventBus] handler for "${String(key)}" failed`, err);
      }
    }
  }

  clear(): void {
    this.handlers.clear();
  }
}
