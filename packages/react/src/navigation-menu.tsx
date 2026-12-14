// A site's main navigation on @ui-sdk, built from data: plain links and
// triggers that open panels of links. Painted by the theme's components.css.

import "@risinghq/ui/theme/components.css";
import {
  NavigationMenu as Base,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@ui-sdk/react/navigation-menu";
import type { ComponentProps, ReactNode } from "react";

import { Chevron } from "./icons.tsx";

export type NavigationLink = {
  label: ReactNode;
  href: string;
  /** A line under the label, inside a panel. */
  description?: ReactNode;
  /** Marks the link as the current page. */
  current?: boolean;
};

export type NavigationPanel = {
  label: ReactNode;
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

function Link({ link }: { link: NavigationLink }) {
  return (
    <NavigationMenuLink href={link.href} current={link.current}>
      <span>{link.label}</span>
      {link.description && <span>{link.description}</span>}
    </NavigationMenuLink>
  );
}

export function NavigationMenu({
  label,
  items,
  ...options
}: NavigationMenuProps) {
  return (
    <Base aria-label={label} {...options}>
      <NavigationMenuList>
        {items.map((item) =>
          "links" in item ? (
            <NavigationMenuItem
              key={item.value ?? item.links[0]?.href}
              value={item.value}
            >
              <NavigationMenuTrigger>
                {item.label}
                <Chevron />
              </NavigationMenuTrigger>
              {/* Closed panels stay in the page, so the server's HTML,
                  crawlers and find in page reach every link. */}
              <NavigationMenuContent hiddenUntilFound>
                <ul>
                  {item.links.map((link) => (
                    <li key={link.href}>
                      <Link link={link} />
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ) : (
            <NavigationMenuItem key={item.href}>
              <NavigationMenuLink href={item.href} current={item.current}>
                {item.label}
              </NavigationMenuLink>
            </NavigationMenuItem>
          ),
        )}
      </NavigationMenuList>
      <NavigationMenuViewport sideOffset={8} />
    </Base>
  );
}
