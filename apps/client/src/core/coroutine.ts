/**
 * Tiny coroutine runner. Boss patterns and story events are written as generators:
 *
 *   function* leap(ctx) {
 *     const t = ctx.telegraphCircle(target, 2, 0.8);
 *     yield 0.8;                       // wait seconds
 *     yield () => ctx.landed;          // wait until predicate
 *     yield* otherPattern(ctx);         // compose
 *   }
 */
export type Wait = number | (() => boolean) | null | undefined | void;
export type Routine = Generator<Wait, void, unknown>;

export class Script {
  private wait = 0;
  private until: (() => boolean) | null = null;
  done = false;

  constructor(private readonly routine: Routine, readonly tag?: string) {}

  update(dt: number): void {
    if (this.done) return;
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait > 0) return;
    }
    if (this.until) {
      if (!this.until()) return;
      this.until = null;
    }
    for (let guard = 0; guard < 64; guard++) {
      let r: IteratorResult<Wait, void>;
      try {
        r = this.routine.next();
      } catch (err) {
        console.error(`[Script ${this.tag ?? ''}] crashed`, err);
        this.done = true;
        return;
      }
      if (r.done) {
        this.done = true;
        return;
      }
      const v = r.value;
      if (typeof v === 'number') {
        if (v > 0) {
          this.wait = v;
          return;
        }
        continue;
      }
      if (typeof v === 'function') {
        if (!v()) {
          this.until = v;
          return;
        }
        continue;
      }
      return; // bare `yield` → resume next frame
    }
  }

  cancel(): void {
    this.done = true;
    try {
      this.routine.return();
    } catch {
      /* ignore */
    }
  }
}

export class ScriptRunner {
  private scripts: Script[] = [];

  run(routine: Routine, tag?: string): Script {
    const s = new Script(routine, tag);
    this.scripts.push(s);
    s.update(0);
    return s;
  }

  update(dt: number): void {
    for (const s of this.scripts) s.update(dt);
    if (this.scripts.some((s) => s.done)) this.scripts = this.scripts.filter((s) => !s.done);
  }

  cancelTag(tag: string): void {
    for (const s of this.scripts) if (s.tag === tag) s.cancel();
  }

  clear(): void {
    for (const s of this.scripts) s.cancel();
    this.scripts = [];
  }

  isRunning(tag: string): boolean {
    return this.scripts.some((s) => s.tag === tag && !s.done);
  }
}
