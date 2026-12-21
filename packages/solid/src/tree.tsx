// Nested items that open and close, from a list. The theme's tree.css paints it.

import type { ComponentProps, JSX } from "@solidjs/web";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/tree.css";
import {
  TreeGroup,
  TreeItem as TreeItemRoot,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
  Tree as TreeRoot,
} from "@ui-sdk/solid/tree";
import { For, Show, createMemo, createSignal, omit } from "solid-js";

import { Check, Chevron, Minus } from "./icons.tsx";

export { createTreeController, treeFromPaths } from "@ui-sdk/solid/tree";

export type TreeItem = {
  value: string;
  label: string;
  /** An empty list is a branch: empty, or read by `load` when it opens. */
  children?: TreeItem[];
  /** Shows before the label. */
  icon?: JSX.Element;
  /** Shows at the end of the row, such as a count. */
  detail?: JSX.Element;
  /** Makes the item a link. */
  href?: string;
  disabled?: boolean;
};

type Own = {
  items: TreeItem[];
  /** Names the tree for assistive technology. */
  label: string;
  /** Reads the children of a branch whose list is empty, the first time it opens. */
  load?: (
    value: string,
    details: { signal: AbortSignal },
  ) => Promise<TreeItem[]>;
};

export type TreeProps = Own &
  Omit<
    ComponentProps<typeof TreeRoot>,
    keyof Own | "children" | "paths" | "loadChildren"
  >;

type Loaded = Record<string, TreeItem[]>;

// A branch keeps its identity while its children load, so its row stays.
function Items(props: {
  items: TreeItem[];
  loaded: Loaded;
  checkable: boolean;
}) {
  return (
    <For each={props.items}>
      {(item) => {
        const children = () =>
          item.children?.length ? item.children : props.loaded[item.value];
        return (
          <TreeItemRoot
            value={item.value}
            branch={Boolean(item.children)}
            disabled={item.disabled}
          >
            <TreeItemLabel
              render={
                item.href === undefined
                  ? undefined
                  : (attrs) => <a {...attrs} href={item.href} />
              }
            >
              <Show when={item.children}>
                <TreeItemIndicator>
                  <Chevron />
                </TreeItemIndicator>
              </Show>
              <Show when={props.checkable}>
                <TreeItemCheckbox>
                  <Check />
                  <Minus />
                </TreeItemCheckbox>
              </Show>
              {item.icon}
              <span>{item.label}</span>
              <Show when={item.detail}>
                <span data-slot="tree-detail">{item.detail}</span>
              </Show>
            </TreeItemLabel>
            <Show when={children()?.length}>
              <TreeGroup>
                <Items
                  items={children() ?? []}
                  loaded={props.loaded}
                  checkable={props.checkable}
                />
              </TreeGroup>
            </Show>
          </TreeItemRoot>
        );
      }}
    </For>
  );
}

function withLoaded(items: TreeItem[], loaded: Loaded): TreeItem[] {
  return items.map((item) => {
    if (!item.children) return item;
    const children = item.children.length
      ? item.children
      : (loaded[item.value] ?? []);
    return { ...item, children: withLoaded(children, loaded) };
  });
}

export function Tree(props: TreeProps) {
  const rest = omit(props, "items", "label", "load", "checkable");
  // Reading props.items builds the elements in it, so it is read once.
  const items = createMemo(() => props.items);
  const [loaded, setLoaded] = createSignal<Loaded>({});

  return (
    <TreeRoot
      {...rest}
      aria-label={props.label}
      items={withLoaded(items(), loaded())}
      checkable={props.checkable}
      loadChildren={
        props.load &&
        (async (value, details) => {
          const children = await props.load?.(value, details);
          setLoaded((before) => ({ ...before, [value]: children ?? [] }));
        })
      }
    >
      <Items
        items={items()}
        loaded={loaded()}
        checkable={Boolean(props.checkable)}
      />
    </TreeRoot>
  );
}
