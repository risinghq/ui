import { PointList } from "@risinghq/ui/solid/elements";

export default function Numbered() {
  return (
    <PointList
      numbered
      frame="card"
      items={[
        {
          title: "Search",
          tag: "Find sources",
          text: "Ask a question and get ranked pages back.",
        },
        {
          title: "Read",
          tag: "Any page",
          text: "Send a URL and get its words without the menus.",
        },
        {
          title: "Watch",
          tag: "Hear about changes",
          text: "Check a page on a schedule and call a webhook.",
        },
      ]}
    />
  );
}
