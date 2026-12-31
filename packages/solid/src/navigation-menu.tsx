// A site's main navigation on @ui-sdk, painted by the theme's
// navigation-menu.css: the parts, and NavigationMenu, which builds them from
// data. ./bare/navigation-menu has the same parts without the look.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/navigation-menu.css";
import type { JSX } from "@solidjs/web";
import {
  NavigationMenuLink as BaseLink,
  NavigationMenuTrigger as BaseTrigger,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenu as NavigationMenuRoot,
  NavigationMenuViewport,
} from "@ui-sdk/solid/navigation-menu";
import {
  For,
  Show,
  children,
  createUniqueId,
  omit,
  type ComponentProps,
} from "solid-js";

import { Chevron } from "./icons.tsx";

export {
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuViewport,
};

function Icon(props: { icon: JSX.Element }) {
  const icon = children(() => props.icon);
  return (
    <Show when={icon()}>
      <span data-slot="navigation-menu-icon" aria-hidden="true">
        {icon()}
      </span>
    </Show>
  );
}

export type NavigationMenuTriggerProps = Omit<
  ComponentProps<typeof BaseTrigger>,
  "children"
> & {
  children?: JSX.Element;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: JSX.Element;
};

export function NavigationMenuTrigger(props: NavigationMenuTriggerProps) {
  const rest = omit(props, "icon", "children");
  const icon = children(() => props.icon);
  return (
    <BaseTrigger {...rest}>
      {props.children}
      <Icon icon={icon() === undefined ? <Chevron /> : icon()} />
    </BaseTrigger>
  );
}

export type NavigationMenuLinkProps = Omit<
  ComponentProps<typeof BaseLink>,
  "children"
> & {
  children?: JSX.Element;
  /** Stands before the label. */
  icon?: JSX.Element;
  /** A line under the label, inside a panel. */
  description?: JSX.Element;
};

export function NavigationMenuLink(props: NavigationMenuLinkProps) {
  const rest = omit(props, "icon", "description", "children");
  const description = children(() => props.description);
  return (
    <BaseLink {...rest}>
      <Icon icon={props.icon} />
      {props.children}
      <Show when={description()}>
        <span data-slot="navigation-menu-description">{description()}</span>
      </Show>
    </BaseLink>
  );
}

export type NavigationLink = {
  label: JSX.Element;
  href: string;
  /** Stands before the label. */
  icon?: JSX.Element;
  /** A line under the label, inside a panel. */
  description?: JSX.Element;
  /** Marks the link as the current page. */
  current?: boolean;
};

export type NavigationGroup = {
  label: JSX.Element;
  links: NavigationLink[];
};

/** A panel holds one list of links, or groups that stand side by side. */
export type NavigationPanel = {
  label: JSX.Element;
  value?: string;
} & (
  | { links: NavigationLink[]; groups?: never }
  | { groups: NavigationGroup[]; links?: never }
);

function PanelLinks(props: { links: NavigationLink[]; labelledby?: string }) {
  return (
    <ul aria-labelledby={props.labelledby}>
      <For each={props.links}>
        {(link) => (
          <li>
            <NavigationMenuLink
              href={link.href}
              current={link.current}
              icon={link.icon}
              description={link.description}
            >
              <span>{link.label}</span>
            </NavigationMenuLink>
          </li>
        )}
      </For>
    </ul>
  );
}

function PanelGroup(props: NavigationGroup) {
  const id = createUniqueId();
  return (
    <div data-slot="navigation-menu-group">
      <div data-slot="navigation-menu-group-label" id={id}>
        {props.label}
      </div>
      <PanelLinks links={props.links} labelledby={id} />
    </div>
  );
}

export type NavigationMenuProps = Omit<
  ComponentProps<typeof NavigationMenuRoot>,
  "children" | "aria-label"
> & {
  /** The landmark's accessible name. Leave it out inside a `<nav>` of your
      own: the menu is then a plain `<div>`. */
  label?: string;
  items: (NavigationLink | NavigationPanel)[];
  /** Replaces the chevron of every trigger. `false` drops it. */
  icon?: JSX.Element;
  /** The distance in pixels from the bar to the open panel. */
  sideOffset?: number;
};

export function NavigationMenu(props: NavigationMenuProps) {
  const options = omit(props, "label", "items", "icon", "sideOffset");
  return (
    <NavigationMenuRoot
      aria-label={props.label}
      render={
        props.label === undefined ? (root) => <div {...root} /> : undefined
      }
      {...options}
    >
      <NavigationMenuList>
        <For each={props.items}>
          {(item) =>
            !("href" in item) ? (
              <NavigationMenuItem value={item.value}>
                <NavigationMenuTrigger icon={props.icon}>
                  {item.label}
                </NavigationMenuTrigger>
                {/* Closed panels stay in the page, so the server's HTML,
                    crawlers and find in page reach every link. */}
                <NavigationMenuContent hiddenUntilFound>
                  {item.groups ? (
                    <For each={item.groups}>
                      {(group) => <PanelGroup {...group} />}
                    </For>
                  ) : (
                    <PanelLinks links={item.links} />
                  )}
                </NavigationMenuContent>
              </NavigationMenuItem>
            ) : (
              <NavigationMenuItem>
                <NavigationMenuLink
                  href={item.href}
                  current={item.current}
                  icon={item.icon}
                >
                  {item.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            )
          }
        </For>
      </NavigationMenuList>
      <NavigationMenuViewport sideOffset={props.sideOffset ?? 8} />
    </NavigationMenuRoot>
  );
}
