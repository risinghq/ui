<!-- Gives a context to what it draws. `value` is an object or a
function, read through so that a later one is seen. -->
<script lang="ts" generics="T extends object">
  import type { Snippet } from "svelte";

  import { provideContext, type Context } from "./part.svelte.ts";

  const props: { context: Context<T>; value: T; children?: Snippet } = $props();
  const current = new Proxy((() => {}) as unknown as T, {
    apply: (_, self, given) =>
      Reflect.apply(props.value as () => unknown, self, given),
    get: (_, name) => Reflect.get(props.value, name),
    has: (_, name) => Reflect.has(props.value, name),
  });

  // svelte-ignore state_referenced_locally
  provideContext(props.context, current);
</script>

{@render props.children?.()}
