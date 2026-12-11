// One requestAnimationFrame loop for every scene on the page. It stops when no
// scene asks for another frame, so an idle page spends nothing; a scene calls
// wake() when something it shows has changed.

export type Runner = {
  /** Draws if needed. Returns true to be called again next frame. */
  tick(now: number): boolean;
};

const runners = new Set<Runner>();
let handle = 0;

function loop(now: number) {
  handle = 0;
  let again = false;
  for (const runner of runners) if (runner.tick(now)) again = true;
  if (again) wake();
}

/** Requests a frame for every runner. */
export function wake() {
  if (!handle && runners.size) handle = requestAnimationFrame(loop);
}

/** Adds a runner to the loop. Returns the function that removes it. */
export function schedule(runner: Runner): () => void {
  runners.add(runner);
  wake();
  return () => {
    runners.delete(runner);
    if (!runners.size && handle) {
      cancelAnimationFrame(handle);
      handle = 0;
    }
  };
}
