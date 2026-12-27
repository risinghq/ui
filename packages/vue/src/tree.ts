// Written by scripts/vue-from-solid.ts from packages/solid/src/tree.tsx.
// Change that file and run `bun run vue`.

// Nested items that open and close, from a list. The theme's tree.css paints it.

import {
  TreeGroup,
  TreeItem as TreeItemRoot,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
  Tree as TreeRoot,
} from "@ui-sdk/vue/tree";
import { type Component } from "vue";

import { component, type Child, type PropsOf } from "./component.ts";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/tree.css";
import { Check, Chevron, Minus } from "./icons.ts";
import { createSignal, h, omit, part } from "./part.ts";

export { createTreeController, treeFromPaths } from "@ui-sdk/vue/tree";

export type TreeItem = {
  value: string;
  label: string;
  /** An empty list is a branch: empty, or read by `load` when it opens. */
  children?: TreeItem[];
  /** Shows before the label. */
  icon?: Child;
  /** Shows at the end of the row, such as a count. */
  detail?: Child;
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
    PropsOf<typeof TreeRoot>,
    keyof Own | "children" | "paths" | "loadChildren"
  >;

type Loaded = Record<string, TreeItem[]>;

// A branch keeps its identity while its children load, so its row stays.
const Items: Component = component<{
  items: TreeItem[];
  loaded: Loaded;
  checkable: boolean;
}>(
  (props) => {
    return props.items.map((item) => {
      const children = () =>
        item.children?.length ? item.children : props.loaded[item.value];
      return h(
        TreeItemRoot,
        {
          value: item.value,
          branch: Boolean(item.children),
          disabled: item.disabled,
        },
        () => [
          h(TreeItemLabel, null, {
            ...(item.href === undefined
              ? null
              : {
                  render: ({ props: attrs, children: Content }: any) =>
                    h("a", { ...attrs, href: item.href }, [h(Content)]),
                }),
            default: () => [
              item.children
                ? h(TreeItemIndicator, null, () => [h(Chevron)])
                : null,
              props.checkable
                ? h(TreeItemCheckbox, null, () => [h(Check), h(Minus)])
                : null,
              item.icon,
              h("span", null, [item.label]),
              item.detail
                ? h("span", { "data-slot": "tree-detail" }, [item.detail])
                : null,
            ],
          }),
          children()?.length
            ? h(TreeGroup, null, () => [
                h(Items, {
                  items: children() ?? [],
                  loaded: props.loaded,
                  checkable: props.checkable,
                }),
              ])
            : null,
        ],
      );
    });
  },
  ["checkable"],
);

function withLoaded(items: TreeItem[], loaded: Loaded): TreeItem[] {
  return items.map((item) => {
    if (!item.children) return item;
    const children = item.children.length
      ? item.children
      : (loaded[item.value] ?? []);
    return { ...item, children: withLoaded(children, loaded) };
  });
}

export const Tree = part<TreeProps>(
  "Tree",
  { props: ["items", "label", "load", "checkable"], booleans: [] },
  (props) => {
    const rest = () => omit(props, "items", "label", "load", "checkable");
    // Reading props.items builds the elements in it, so it is read once.
    const items = () => props.items;
    const [loaded, setLoaded] = createSignal<Loaded>({});

    return () =>
      h(
        TreeRoot,
        {
          ...rest(),
          "aria-label": props.label,
          items: withLoaded(items(), loaded()),
          checkable: props.checkable,
          loadChildren:
            props.load &&
            (async (value, details) => {
              const children = await props.load?.(value, details);
              setLoaded((before) => ({ ...before, [value]: children ?? [] }));
            }),
        },
        () => [
          h(Items, {
            items: items(),
            loaded: loaded(),
            checkable: Boolean(props.checkable),
          }),
        ],
      );
  },
);
