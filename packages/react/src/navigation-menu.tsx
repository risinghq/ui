// A site's main navigation on @ui-sdk, painted by the theme's
// navigation-menu.css: the parts, and NavigationMenu, which builds them from
// data. ./bare/navigation-menu has the same parts without the look.

import "@risinghq/ui/theme/components.css";
import {
  NavigationMenuLink as BaseLink,
  NavigationMenuTrigger as BaseTrigger,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenu as NavigationMenuRoot,
  NavigationMenuViewport,
} from "@ui-sdk/react/navigation-menu";
import type { ComponentProps, ReactNode } from "react";

import { Chevron } from "./icons.tsx";

export {
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuViewport,
};

function Icon({ children }: { children: ReactNode }) {
  return (
    <span data-slot="navigation-menu-icon" aria-hidden="true">
      {children}
    </span>
  );
}

export type NavigationMenuTriggerProps = Omit<
  ComponentProps<typeof BaseTrigger>,
  "children"
> & {
  children?: ReactNode;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: ReactNode;
};

const chevron = <Chevron />;

export function NavigationMenuTrigger({
  icon = chevron,
  children,
  ...props
}: NavigationMenuTriggerProps) {
  return (
    <BaseTrigger {...props}>
      {children}
      {icon ? <Icon>{icon}</Icon> : null}
    </BaseTrigger>
  );
}

export type NavigationMenuLinkProps = Omit<
  ComponentProps<typeof BaseLink>,
  "children"
> & {
  children?: ReactNode;
  /** Stands before the label. */
  icon?: ReactNode;
  /** A line under the label, inside a panel. */
  description?: ReactNode;
};

export function NavigationMenuLink({
  icon,
  description,
  children,
  ...props
}: NavigationMenuLinkProps) {
  return (
    <BaseLink {...props}>
      {icon ? <Icon>{icon}</Icon> : null}
      {children}
      {description ? (
        <span data-slot="navigation-menu-description">{description}</span>
      ) : null}
    </BaseLink>
  );
}

export type NavigationLink = {
  label: ReactNode;
  href: string;
  /** Stands before the label. */
  icon?: ReactNode;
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
  ComponentProps<typeof NavigationMenuRoot>,
  "children" | "aria-label"
> & {
  /** The landmark's accessible name. Leave it out inside a `<nav>` of your
      own: the menu is then a plain `<div>`. */
  label?: string;
  items: (NavigationLink | NavigationPanel)[];
  /** Replaces the chevron of every trigger. `false` drops it. */
  icon?: ReactNode;
  /** The distance in pixels from the bar to the open panel. */
  sideOffset?: number;
};

export function NavigationMenu({
  label,
  items,
  icon,
  sideOffset = 8,
  ...options
}: NavigationMenuProps) {
  return (
    <NavigationMenuRoot
      aria-label={label}
      render={label === undefined ? <div /> : undefined}
      {...options}
    >
      <NavigationMenuList>
        {items.map((item) =>
          "links" in item ? (
            <NavigationMenuItem
              key={item.value ?? item.links[0]?.href}
              value={item.value}
            >
              <NavigationMenuTrigger icon={icon}>
                {item.label}
              </NavigationMenuTrigger>
              {/* Closed panels stay in the page, so the server's HTML,
                  crawlers and find in page reach every link. */}
              <NavigationMenuContent hiddenUntilFound>
                <ul>
                  {item.links.map((link) => (
                    <li key={link.href}>
                      <NavigationMenuLink
                        href={link.href}
                        current={link.current}
                        icon={link.icon}
                        description={link.description}
                      >
                        <span>{link.label}</span>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ) : (
            <NavigationMenuItem key={item.href}>
              <NavigationMenuLink
                href={item.href}
                current={item.current}
                icon={item.icon}
              >
                {item.label}
              </NavigationMenuLink>
            </NavigationMenuItem>
          ),
        )}
      </NavigationMenuList>
      <NavigationMenuViewport sideOffset={sideOffset} />
    </NavigationMenuRoot>
  );
}
