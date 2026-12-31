// Nested items that open and close, from a list. The theme's tree.css paints it.

import {
  TreeGroup,
  TreeItem as TreeItemRoot,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
  Tree as TreeRoot,
} from "@ui-sdk/react/tree";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/tree.css";
import {
  useMemo,
  useReducer,
  type ComponentProps,
  type ReactNode,
} from "react";

import { Check, Chevron, Minus } from "./icons.tsx";

export { createTreeController, treeFromPaths } from "@ui-sdk/react/tree";

export type TreeItem = {
  value: string;
  label: string;
  /** An empty list is a branch: empty, or read by `load` when it opens. */
  children?: TreeItem[];
  /** Shows before the label. */
  icon?: ReactNode;
  /** Shows at the end of the row, such as a count. */
  detail?: ReactNode;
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

function withLoaded(items: TreeItem[], loaded: Loaded): TreeItem[] {
  return items.map((item) => {
    if (!item.children) return item;
    const children = item.children.length
      ? item.children
      : (loaded[item.value] ?? []);
    return { ...item, children: withLoaded(children, loaded) };
  });
}

function Items({
  items,
  checkable,
}: {
  items: TreeItem[];
  checkable: boolean;
}) {
  return items.map((item) => (
    <TreeItemRoot
      key={item.value}
      value={item.value}
      branch={Boolean(item.children)}
      disabled={item.disabled}
    >
      <TreeItemLabel
        render={item.href === undefined ? undefined : <a href={item.href} />}
      >
        {item.children && (
          <TreeItemIndicator>
            <Chevron />
          </TreeItemIndicator>
        )}
        {checkable && (
          <TreeItemCheckbox>
            <Check />
            <Minus />
          </TreeItemCheckbox>
        )}
        {item.icon}
        <span>{item.label}</span>
        {item.detail && <span data-slot="tree-detail">{item.detail}</span>}
      </TreeItemLabel>
      {item.children && item.children.length > 0 && (
        <TreeGroup>
          <Items items={item.children} checkable={checkable} />
        </TreeGroup>
      )}
    </TreeItemRoot>
  ));
}

const addChildren = (loaded: Loaded, added: Loaded): Loaded => ({
  ...loaded,
  ...added,
});

export function Tree({ items, label, load, checkable, ...rest }: TreeProps) {
  const [loaded, addLoaded] = useReducer(addChildren, {});
  const shown = useMemo(() => withLoaded(items, loaded), [items, loaded]);

  return (
    <TreeRoot
      {...rest}
      aria-label={label}
      items={shown}
      checkable={checkable}
      loadChildren={
        load &&
        (async (value, details) => {
          addLoaded({ [value]: await load(value, details) });
        })
      }
    >
      <Items items={shown} checkable={Boolean(checkable)} />
    </TreeRoot>
  );
}
