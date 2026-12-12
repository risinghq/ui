<!-- A list beside the item it selects; one pane at a time when narrow. -->
<script lang="ts" module>
  import type { Snippet } from "svelte";

  import type { Attrs, Child } from "../types.ts";

  export type ListDetailProps<T> = Omit<Attrs, "children"> & {
    items: T[];
    /** A stable key per item; it names the selection. */
    itemKey: (item: T) => string;
    label: Snippet<[T]>;
    meta?: Snippet<[T]>;
    detail: Snippet<[T]>;
    /** The key selected at first; it follows the prop when the prop changes. */
    selected?: string;
    onSelect?: (key: string | undefined) => void;
    /** Shown in the detail pane while nothing is selected. */
    empty?: Child;
    /** The back button's label on a narrow pane. */
    backLabel?: string;
  };
</script>

<script lang="ts" generics="T">
  import Button from "../button/Button.svelte";
  import Content from "../shared/Content.svelte";

  let {
    items,
    itemKey,
    label,
    meta,
    detail,
    selected,
    onSelect,
    empty = "Nothing selected",
    backLabel = "Back",
    class: cls,
    ...rest
  }: ListDetailProps<T> = $props();

  // A writable derived: it follows the prop and takes local selection between.
  let key = $derived(selected);
  const current = $derived(
    key === undefined ? undefined : items.find((item) => itemKey(item) === key),
  );

  function select(next: string | undefined) {
    key = next;
    onSelect?.(next);
  }
</script>

<div {...rest} class={["list-detail", cls]} data-selected={current === undefined ? undefined : ""}>
  <ul class="list-detail-list">
    {#each items as item (itemKey(item))}
      {@const id = itemKey(item)}
      <li>
        <button type="button" aria-current={id === key ? "true" : undefined} onclick={() => select(id)}>
          <span class="list-detail-title">{@render label(item)}</span>
          {#if meta}<span class="list-detail-meta">{@render meta(item)}</span>{/if}
        </button>
      </li>
    {/each}
  </ul>
  <div class="list-detail-pane">
    {#if current === undefined}
      <div class="list-detail-empty"><Content value={empty} /></div>
    {:else}
      <Button class="list-detail-back" variant="ghost" size="sm" onclick={() => select(undefined)}>
        {backLabel}
      </Button>
      {@render detail(current)}
    {/if}
  </div>
</div>
