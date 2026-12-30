import { Icon } from "@risinghq/ui/solid/icon";
import { TabBar } from "@risinghq/ui/solid/tab-bar";
import { Bell, House, Search, User } from "lucide";
import { createSignal } from "solid-js";

const PLACES = [
  { value: "home", label: "Home", icon: () => <Icon icon={House} /> },
  { value: "search", label: "Search", icon: () => <Icon icon={Search} /> },
  { value: "alerts", label: "Alerts", icon: () => <Icon icon={Bell} /> },
  { value: "you", label: "You", icon: () => <Icon icon={User} /> },
];

export default function Basic() {
  const [place, setPlace] = createSignal("home");

  return (
    <TabBar
      label="Main"
      items={PLACES}
      value={place()}
      onValueChange={setPlace}
      style={{ width: "min(100%, 22rem)", "margin-inline": "auto" }}
    />
  );
}
