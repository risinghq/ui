// The runes the parts are built on. This file is JavaScript because Vite's
// prebundling, which a Svelte library goes through in dev, reads the types of
// a .svelte file and of a .ts file but not of a .svelte.ts one.

export function state(initial) {
  let value = $state.raw(initial);
  return { get: () => value, set: (next) => void (value = next) };
}

export function derived(read) {
  let value = $derived.by(read);
  return { get: () => value, set: (next) => void (value = next) };
}

export function effect(run) {
  $effect(run);
}
