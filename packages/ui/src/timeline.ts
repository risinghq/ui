// Steps that run at set times after a start, cancelled together: a scripted
// chat that types its answer, a window that plays a scene once.

export type Timeline = {
  /** Runs `step` `ms` milliseconds from now. */
  at(ms: number, step: () => void): void;
  /** Drops every step that has not run yet. */
  cancel(): void;
};

export function timeline(): Timeline {
  const pending = new Set<ReturnType<typeof setTimeout>>();
  return {
    at(ms, step) {
      const id = setTimeout(() => {
        pending.delete(id);
        step();
      }, ms);
      pending.add(id);
    },
    cancel() {
      for (const id of pending) clearTimeout(id);
      pending.clear();
    },
  };
}
