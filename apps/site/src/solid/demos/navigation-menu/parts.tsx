import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@risinghq/ui/solid/navigation-menu";

const Doc = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
    <path d="M4 2h5l3 3v9H4zM9 2v3h3" />
  </svg>
);

export default function Parts() {
  return (
    <NavigationMenuRoot aria-label="Documentation">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger icon={false}>Learn</NavigationMenuTrigger>
          <NavigationMenuContent hiddenUntilFound>
            <ul>
              <li>
                <NavigationMenuLink
                  href="#guides"
                  icon={<Doc />}
                  description="Step by step, from the first invoice."
                >
                  Guides
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink
                  href="#reference"
                  icon={<Doc />}
                  description="Every field and every endpoint."
                >
                  Reference
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#support">Support</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
      <NavigationMenuViewport sideOffset={16} />
    </NavigationMenuRoot>
  );
}
