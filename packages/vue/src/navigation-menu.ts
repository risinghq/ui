// Written by scripts/vue-from-solid.ts from packages/solid/src/navigation-menu.tsx.
// Change that file and run `bun run vue`.

// A site's main navigation on @ui-sdk, painted by the theme's
// navigation-menu.css: the parts, and NavigationMenu, which builds them from
// data. ./bare/navigation-menu has the same parts without the look.

import {
  NavigationMenuLink as BaseLink,
  NavigationMenuTrigger as BaseTrigger,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenu as NavigationMenuRoot,
  NavigationMenuViewport,
} from "@ui-sdk/vue/navigation-menu";
import { useId } from "vue";

import { component, type Child, type PropsOf } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/navigation-menu.css";

import { Chevron } from "./icons.ts";
import { h, omit, part } from "./part.ts";

export {
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuViewport,
};

const Icon = component<{ icon: Child }>((props) => {
  const icon = () => props.icon;
  return icon()
    ? h(
        "span",
        { "data-slot": "navigation-menu-icon", "aria-hidden": "true" },
        [icon()],
      )
    : null;
});

export type NavigationMenuTriggerProps = Omit<
  PropsOf<typeof BaseTrigger>,
  "children"
> & {
  children?: Child;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: Child;
};

export const NavigationMenuTrigger = component<NavigationMenuTriggerProps>(
  (props, { slots }) => {
    const rest = () => omit(props, "icon", "children");
    const icon = () => props.icon;
    return h(BaseTrigger, { ...rest() }, () => [
      slots.default?.(),
      h(Icon, { icon: icon() === undefined ? h(Chevron) : icon() }),
    ]);
  },
);

export type NavigationMenuLinkProps = Omit<
  PropsOf<typeof BaseLink>,
  "children"
> & {
  children?: Child;
  /** Stands before the label. */
  icon?: Child;
  /** A line under the label, inside a panel. */
  description?: Child;
};

export const NavigationMenuLink = component<NavigationMenuLinkProps>(
  (props, { slots }) => {
    const rest = () => omit(props, "icon", "description", "children");
    const description = () => props.description;
    return h(BaseLink, { ...rest() }, () => [
      h(Icon, { icon: props.icon }),
      slots.default?.(),
      description()
        ? h("span", { "data-slot": "navigation-menu-description" }, [
            description(),
          ])
        : null,
    ]);
  },
);

export type NavigationLink = {
  label: Child;
  href: string;
  /** Stands before the label. */
  icon?: Child;
  /** A line under the label, inside a panel. */
  description?: Child;
  /** Marks the link as the current page. */
  current?: boolean;
};

export type NavigationGroup = {
  label: Child;
  links: NavigationLink[];
};

/** A panel holds one list of links, or groups that stand side by side. */
export type NavigationPanel = {
  label: Child;
  value?: string;
} & (
  | { links: NavigationLink[]; groups?: never }
  | { groups: NavigationGroup[]; links?: never }
);

const PanelLinks = component<{ links: NavigationLink[]; labelledby?: string }>(
  (props) => {
    return h("ul", { "aria-labelledby": props.labelledby }, [
      props.links.map((link) =>
        h("li", null, [
          h(
            NavigationMenuLink,
            {
              href: link.href,
              current: link.current,
              icon: link.icon,
              description: link.description,
            },
            () => [h("span", null, [link.label])],
          ),
        ]),
      ),
    ]);
  },
);

const PanelGroup = part<NavigationGroup>(
  "PanelGroup",
  { props: ["label", "links"], booleans: [] },
  (props) => {
    const id = useId();
    return () =>
      h("div", { "data-slot": "navigation-menu-group" }, [
        h("div", { "data-slot": "navigation-menu-group-label", id }, [
          props.label,
        ]),
        h(PanelLinks, { links: props.links, labelledby: id }),
      ]);
  },
);

export type NavigationMenuProps = Omit<
  PropsOf<typeof NavigationMenuRoot>,
  "children" | "aria-label"
> & {
  /** The landmark's accessible name. Leave it out inside a `<nav>` of your
      own: the menu is then a plain `<div>`. */
  label?: string;
  items: (NavigationLink | NavigationPanel)[];
  /** Replaces the chevron of every trigger. `false` drops it. */
  icon?: Child;
  /** The distance in pixels from the bar to the open panel. */
  sideOffset?: number;
};

export const NavigationMenu = component<NavigationMenuProps>((props) => {
  const options = () => omit(props, "label", "items", "icon", "sideOffset");
  return h(
    NavigationMenuRoot,
    { "aria-label": props.label, ...options() },
    {
      ...(props.label === undefined
        ? {
            render: ({ props: root, children: Content }: any) =>
              h("div", { ...root }, [h(Content)]),
          }
        : null),
      default: () => [
        h(NavigationMenuList, null, () => [
          props.items.map((item) =>
            !("href" in item)
              ? h(NavigationMenuItem, { value: item.value }, () => [
                  h(NavigationMenuTrigger, { icon: props.icon }, () => [
                    item.label,
                  ]),
                  h(NavigationMenuContent, { hiddenUntilFound: true }, () => [
                    item.groups
                      ? item.groups.map((group) => h(PanelGroup, { ...group }))
                      : h(PanelLinks, { links: item.links }),
                  ]),
                ])
              : h(NavigationMenuItem, null, () => [
                  h(
                    NavigationMenuLink,
                    { href: item.href, current: item.current, icon: item.icon },
                    () => [item.label],
                  ),
                ]),
          ),
        ]),
        h(NavigationMenuViewport, { sideOffset: props.sideOffset ?? 8 }),
      ],
    },
  );
});
