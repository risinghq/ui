import { Board } from "@risinghq/ui/solid/board";

export default function Basic() {
  return (
    <Board
      label="Website launch"
      columns={[
        { value: "todo", label: "To do" },
        { value: "doing", label: "Doing", limit: 2 },
        { value: "done", label: "Done" },
      ]}
      cards={[
        { value: "copy", label: "Write the home page" },
        { value: "photos", label: "Choose the photos" },
        { value: "form", label: "Test the contact form" },
        { value: "domain", label: "Point the domain" },
      ]}
      defaultValue={{
        todo: ["photos", "form"],
        doing: ["copy"],
        done: ["domain"],
      }}
    />
  );
}
