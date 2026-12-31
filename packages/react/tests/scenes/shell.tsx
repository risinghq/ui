import {
  SidebarLink,
  SidebarSection,
  TabBar,
  TabBarLink,
} from "../../src/shell.tsx";

/** An app's links, with a count on what waits. */
export function Waiting() {
  return (
    <>
      <aside className="ui-app-sidebar">
        <SidebarSection title="Shop">
          <SidebarLink href="#chats" count={3}>
            Chats
          </SidebarLink>
          <SidebarLink href="#orders" count={0}>
            Orders
          </SidebarLink>
        </SidebarSection>
      </aside>
      <TabBar>
        <TabBarLink href="#chats" icon={<svg />} count={120}>
          Chats
        </TabBarLink>
        <TabBarLink href="#orders" icon={<svg />}>
          Orders
        </TabBarLink>
      </TabBar>
    </>
  );
}
