<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/tree.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Tree as TreeRoot } from "@ui-sdk/svelte/tree";

  import { omit, createMemo, createSignal, withBound } from "../part.svelte.ts";
  import Items from "./Items.svelte";
  import { type Loaded, withLoaded, type TreeProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/tree.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    expanded: boundExpanded = $bindable(),
    onExpandedChange: tellExpanded,
    checked: boundChecked = $bindable(),
    onCheckedChange: tellChecked,
    ...given
  }: TreeProps = $props();
  const partProps = withBound<TreeProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
    expanded: {
      get: () => boundExpanded,
      set: (next) => (boundExpanded = next),
      tell: () => tellExpanded,
    },
    checked: {
      get: () => boundChecked,
      set: (next) => (boundChecked = next),
      tell: () => tellChecked,
    },
  });

  const rest = omit(partProps, "items", "label", "load", "checkable");
  // Reading props.items builds the elements in it, so it is read once.
  const items = createMemo(() => partProps.items);
  const [loaded, setLoaded] = createSignal<Loaded>({});
</script>

<TreeRoot
  {...rest}
  aria-label={partProps.label}
  items={withLoaded(items(), loaded())}
  checkable={partProps.checkable}
  loadChildren={partProps.load &&
    (async (value, details) => {
      const children = await partProps.load?.(value, details);
      setLoaded((before) => ({ ...before, [value]: children ?? [] }));
    })}
  ><Items
    items={items()}
    loaded={loaded()}
    checkable={Boolean(partProps.checkable)}
  ></Items></TreeRoot
>
