// A site's main navigation on @ui-sdk, built from data: plain links and
// triggers that open panels of links. Painted by the theme's components.css.

import "@risinghq/ui/theme/components.css";
import type { JSX } from "@solidjs/web";
import {
  NavigationMenu as Base,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@ui-sdk/solid/navigation-menu";
import { For, omit, Show, type ComponentProps } from "solid-js";

import { Chevron } from "./icons.tsx";

export type NavigationLink = {
  label: JSX.Element;
  href: string;
  /** A line under the label, inside a panel. */
  description?: JSX.Element;
  /** Marks the link as the current page. */
  current?: boolean;
};

export type NavigationPanel = {
  label: JSX.Element;
  links: NavigationLink[];
  value?: string;
};

export type NavigationMenuProps = Omit<
  ComponentProps<typeof Base>,
  "children" | "aria-label"
> & {
  /** The landmark's accessible name. */
  label: string;
  items: (NavigationLink | NavigationPanel)[];
};

function Link(props: { link: NavigationLink }) {
  return (
    <NavigationMenuLink href={props.link.href} current={props.link.current}>
      <span>{props.link.label}</span>
      <Show when={props.link.description}>
        <span>{props.link.description}</span>
      </Show>
    </NavigationMenuLink>
  );
}

export function NavigationMenu(props: NavigationMenuProps) {
  const options = omit(props, "label", "items");
  return (
    <Base aria-label={props.label} {...options}>
      <NavigationMenuList>
        <For each={props.items}>
          {(item) =>
            "links" in item ? (
              <NavigationMenuItem value={item.value}>
                <NavigationMenuTrigger>
                  {item.label}
                  <Chevron />
                </NavigationMenuTrigger>
                {/* Closed panels stay in the page, so the server's HTML,
                    crawlers and find in page reach every link. */}
                <NavigationMenuContent hiddenUntilFound>
                  <ul>
                    <For each={item.links}>
                      {(link) => (
                        <li>
                          <Link link={link} />
                        </li>
                      )}
                    </For>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            ) : (
              <NavigationMenuItem>
                <NavigationMenuLink href={item.href} current={item.current}>
                  {item.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            )
          }
        </For>
      </NavigationMenuList>
      <NavigationMenuViewport sideOffset={8} />
    </Base>
  );
}
