import type { Action } from '@tmvd/shared';

type ActionOf<T extends Action['type']> = Extract<Action, { type: T }>;

/**
 * Executes data-driven actions. Each module registers the handlers it owns, so content can
 * combine actions freely without modules knowing about each other.
 */
export class ActionRunner {
  private readonly handlers = new Map<Action['type'], (a: Action) => void>();

  register<T extends Action['type']>(type: T, fn: (a: ActionOf<T>) => void): void {
    this.handlers.set(type, fn as (a: Action) => void);
  }

  run(actions: readonly Action[] | undefined): void {
    if (!actions) return;
    for (const a of actions) {
      const h = this.handlers.get(a.type);
      if (!h) {
        console.warn(`[ActionRunner] no handler for action "${a.type}"`, a);
        continue;
      }
      try {
        h(a);
      } catch (err) {
        console.error(`[ActionRunner] action "${a.type}" failed`, a, err);
      }
    }
  }
}
