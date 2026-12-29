import { Tabs } from "@risinghq/ui/solid/disclosure";
import { Icon } from "@risinghq/ui/solid/icon";
import { Bell, CalendarDays, Mail } from "lucide";

const items = [
  {
    value: "inbox",
    label: "Inbox",
    icon: () => <Icon icon={Mail} />,
    content: "Three letters wait for an answer.",
  },
  {
    value: "planner",
    label: "Planner",
    icon: () => <Icon icon={CalendarDays} />,
    content: "Lunch with the garden club at one.",
  },
  {
    value: "alerts",
    label: "Alerts",
    icon: () => <Icon icon={Bell} />,
    content: "Frost tonight. Cover the seedlings.",
  },
];

export default function Icons() {
  return <Tabs variant="icons" label="Your day" items={items} />;
}
